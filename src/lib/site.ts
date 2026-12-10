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

/** Addresses of the senior portal pages. */
export const portalLinks = {
  dashboard: "/dashboard",
  services: "/services",
  saved: "/saved",
  announcements: "/announcements",
  help: "/help",
  benefits: "/benefits",
  settings: "/settings",
  requests: "/requests",
  newRequest: (serviceId?: string) => (serviceId ? `/requests/new?service=${encodeURIComponent(serviceId)}` : "/requests/new"),
  /** A request that starts with "Not sure – please help me choose" picked, for questions that fit no service. */
  askOffice: "/requests/new?service=not-sure",
  service: (id: string) => `/services/${encodeURIComponent(id)}`,
  category: (name: string) => `/services?category=${encodeURIComponent(name)}`,
};
