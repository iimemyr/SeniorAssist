/**
 * Contact details shown on the landing page help section.
 * Fill these in with the real office's details before real use.
 * While a value is empty, that line is simply not shown.
 */
export const siteConfig = {
  /** Office that answers questions, e.g. "Office for Senior Citizens Affairs (OSCA)". */
  helpOffice: "your local Office for Senior Citizens Affairs (OSCA)",
  /** Phone number seniors can call for help, e.g. "(02) 1234 5678". */
  helpPhone: "",
  /** When the phone is answered, e.g. "Monday to Friday, 8:00 AM to 5:00 PM". */
  helpHours: "",
};

/** Links into the dashboard tabs (they become real pages in Phase 2). */
export const portalLinks = {
  dashboard: "/dashboard",
  services: "/dashboard?tab=services",
  announcements: "/dashboard?tab=announcements",
  help: "/dashboard?tab=faq",
  requests: "/dashboard?tab=requests",
  category: (name: string) => `/dashboard?tab=services&category=${encodeURIComponent(name)}`,
};
