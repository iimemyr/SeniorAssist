import { isAuthRetryableFetchError, type AuthError } from "@supabase/supabase-js";

export type FriendlyAuthError = {
  /** Plain sentence to show the person. */
  message: string;
  /** Which field the problem is about, if any, so it can be shown next to that field. */
  field?: "email" | "password";
  /** The account exists but the email address was never confirmed. */
  unconfirmed?: boolean;
};

/** Turns Supabase sign-in errors into short, plain sentences with a next step. */
export function friendlyAuthError(error: AuthError | Error | null | undefined): FriendlyAuthError {
  if (!error) return { message: "Something went wrong. Please try again." };
  const text = (error.message || "").toLowerCase();

  if (isAuthRetryableFetchError(error) || text.includes("failed to fetch") || text.includes("network")) {
    return { message: "We could not reach SeniorAssist. Please check your internet connection and try again." };
  }

  // Newer Supabase versions send a code; older messages are matched by their wording.
  const code = ("code" in error && error.code) ||
    (text.includes("invalid login credentials") ? "invalid_credentials" :
     text.includes("email not confirmed") ? "email_not_confirmed" :
     text.includes("already registered") ? "user_already_exists" : undefined);

  switch (code) {
    case "invalid_credentials":
      return { message: "That email and password do not match. Please check them and try again. You can press the eye inside the password box to see what you typed.", field: "password" };
    case "email_not_confirmed":
      return { message: "Please confirm your email address first. Open the email we sent you and press the link inside.", unconfirmed: true };
    case "user_already_exists":
    case "email_exists":
      return { message: "There is already an account with this email address. Please log in instead.", field: "email" };
    case "weak_password":
      return { message: "Please choose a longer password. Use at least 6 letters or numbers.", field: "password" };
    case "same_password":
      return { message: "Your new password must be different from your old one.", field: "password" };
    case "email_address_invalid":
      return { message: "Please check the email address. It should look like name@example.com.", field: "email" };
    case "over_email_send_rate_limit":
    case "over_request_rate_limit":
      return { message: "There were too many tries in a short time. Please wait a few minutes, then try again." };
    case "signup_disabled":
      return { message: "New accounts cannot be created right now. Please ask the office for help." };
    case "user_banned":
      return { message: "This account cannot be used right now. Please contact the office." };
  }
  return { message: "Something went wrong. Please try again in a moment." };
}

/** Simple checks before sending anything, so mistakes are explained next to the field. */
export function emailProblem(email: string) {
  const value = email.trim();
  if (!value) return "Please enter your email address.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return "Please check the email address. It should look like name@example.com.";
  return "";
}

export function newPasswordProblem(password: string) {
  if (!password) return "Please choose a password.";
  if (password.length < 6) return "Please use at least 6 letters or numbers.";
  return "";
}
