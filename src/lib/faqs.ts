import { portalLinks } from "@/lib/site";

export type Faq = {
  question: string;
  answer: string;
  /** Words people may type that are not in the question or answer, so search still finds it. */
  keywords?: string[];
  /** Where to go next, shown as buttons under the answer. */
  links?: { label: string; href: string }[];
};

export const faqs: Faq[] = [
  {
    question: "How do I get a senior citizen ID?",
    answer: "Go to the Office for Senior Citizens Affairs (OSCA) of your city or municipality. The ID is free and is honored everywhere in the Philippines. Ask your OSCA for its list of documents; it can differ from place to place.",
    keywords: ["card", "osca", "apply", "new"],
    links: [{ label: "Senior citizen ID services", href: portalLinks.category("Documents") }],
  },
  {
    question: "I lost my senior citizen ID. What do I do?",
    answer: "Go to your OSCA and ask for a replacement. Many OSCAs ask for an affidavit of loss, ID photos and proof of where you live, and some charge a small fee. Ask yours for its exact list.",
    keywords: ["missing", "stolen", "damaged", "replace", "card", "new"],
    links: [{ label: "Senior Citizen ID Replacement", href: portalLinks.category("Documents") }],
  },
  {
    question: "What discounts do senior citizens get?",
    answer: "A 20% discount and no VAT on medicines, doctors' fees, transport, restaurants, hotels, leisure, and funeral services, plus 5% off water and electricity in some cases.",
    keywords: ["benefits", "privileges", "save", "price", "fare", "jeepney", "bus", "medicine"],
    links: [{ label: "See all benefits", href: portalLinks.benefits }],
  },
  {
    question: "Who can get the social pension?",
    answer: "Senior citizens who are frail, sickly or have a disability, and have no pension, no permanent income and no regular support from family. It is at least ₱1,000 a month. Ask your OSCA or the social welfare office of your city or municipality.",
    keywords: ["money", "allowance", "cash", "indigent", "poor", "monthly"],
    links: [{ label: "Social pension benefits", href: `${portalLinks.benefits}#pension` }],
  },
  {
    question: "What if a store refuses my discount?",
    answer: "Refusing a valid senior citizen discount is against the law. Tell your OSCA; it can help you file a complaint. You can also send a report from here.",
    keywords: ["complaint", "report", "denied", "refused", "shop", "restaurant"],
    links: [{ label: "Report a Refused Discount", href: portalLinks.category("Your rights") }],
  },
  {
    question: "How do I get a medicine purchase booklet?",
    answer: "Your OSCA gives it for free. Bring it with your senior citizen ID whenever you buy medicine with the discount.",
    keywords: ["medicine", "pharmacy", "drugstore", "booklet"],
    links: [{ label: "Health services", href: portalLinks.category("Health") }],
  },
  {
    question: "What documents should I bring?",
    answer: "Bring your senior citizen ID. Other requirements depend on the service. Each service page has a “What to bring” list you can tick off.",
    keywords: ["requirements", "papers", "checklist", "need"],
    links: [{ label: "Find a service", href: portalLinks.services }],
  },
  {
    question: "Can I send a request for help here?",
    answer: "Yes. Log in, open a service, and press “Ask for help with this”. Your request appears in My requests right away, and you can follow it there as the office reviews it.",
    keywords: ["apply", "ask", "application", "status", "track", "follow", "contact", "call", "phone", "talk", "person", "office"],
    links: [{ label: "Find a service", href: portalLinks.services }, { label: "My requests", href: portalLinks.requests }],
  },
  {
    question: "How do I make the text bigger?",
    answer: "Open Settings (the gear at the top of the page), then choose A+ for large or A++ for extra large. You can choose High contrast there too. This device remembers your choice.",
    keywords: ["text", "size", "font", "letters", "big", "small", "read", "contrast", "eyes", "zoom"],
    links: [{ label: "Open Settings", href: portalLinks.settings }],
  },
  {
    question: "Is my information safe?",
    answer: "Only you and the office staff can see your requests. This is a student project, so please use test information for now, not your real details.",
    keywords: ["privacy", "private", "data", "secure"],
  },
];
