/** Re-mounts on every page change (Next "template" file), so each new admin page fades in gently. */
export default function AdminTemplate({ children }: { children: React.ReactNode }) {
  return <div className="page-in">{children}</div>;
}
