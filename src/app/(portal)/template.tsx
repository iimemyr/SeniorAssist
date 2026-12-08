/** Re-mounts on every page change (Next "template" file), so each new page fades in gently. */
export default function PortalTemplate({ children }: { children: React.ReactNode }) {
  return <div className="page-in">{children}</div>;
}
