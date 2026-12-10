/**
 * Remembers where someone was when they chose to log in, so they come back to it afterwards.
 * Kept in localStorage (not the address) so it survives "create account → confirm email → log in".
 */
export const returnPathKey = "seniorassist-return-to";
const lifetimeMs = 2 * 60 * 60 * 1000;

/** Only addresses inside this site, so nothing can send a person elsewhere after login. */
function isSafePath(path: unknown): path is string {
  return typeof path === "string" && path.startsWith("/") && !path.startsWith("//") && !path.includes("\\");
}

export function rememberReturnPath(path: string) {
  // The public landing page is not a useful "resume here" destination after login.
  if (!isSafePath(path) || path.split(/[?#]/, 1)[0] === "/") return;
  try {
    localStorage.setItem(returnPathKey, JSON.stringify({ path, at: Date.now() }));
  } catch {
    // Storage can be unavailable; logging in then goes to the usual start page.
  }
}

/** The remembered address, or null if there is none or it is more than two hours old. */
export function peekReturnPath(): string | null {
  try {
    const saved = JSON.parse(localStorage.getItem(returnPathKey) || "null");
    return saved && isSafePath(saved.path) && Date.now() - saved.at < lifetimeMs ? saved.path : null;
  } catch {
    return null;
  }
}

export function clearReturnPath() {
  try {
    localStorage.removeItem(returnPathKey);
  } catch {
    // Nothing to clear.
  }
}

/** Where to go after logging in. Administrators always go to the admin area. */
export function destinationFor(role: "user" | "admin") {
  if (role === "admin") return "/admin";

  const returnPath = peekReturnPath();
  // Logging in from the public landing page should start the user area, not send
  // the person straight back to the same landing page.
  const isLandingPage = returnPath?.split(/[?#]/, 1)[0] === "/";
  return returnPath && !isLandingPage ? returnPath : "/dashboard";
}
