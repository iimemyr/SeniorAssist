export type Role = "user" | "admin";

export type Service = {
  id: string;
  icon: string;
  title: string;
  category: string;
  description: string;
  details: string[];
  requirements: string[];
  office: string;
  /** "Who can get this", one line each. Missing until migration 202612100003 is run. */
  eligibility?: string[];
};

export type Announcement = {
  id: string;
  title: string;
  body: string;
  published: boolean;
  created_at: string;
};

export const requestStatuses = [
  "pending",
  "in_review",
  "approved",
  "completed",
  "declined",
] as const;

export type RequestStatus = (typeof requestStatuses)[number];

export const statusLabel: Record<RequestStatus, string> = {
  pending: "Pending",
  in_review: "In review",
  approved: "Approved",
  completed: "Completed",
  declined: "Declined",
};

/** The same statuses in the words seniors see: the first step is "Sent", as on the progress tracker. */
export const seniorStatusLabel: Record<RequestStatus, string> = { ...statusLabel, pending: "Sent" };

export type AssistanceRequest = {
  id: string | number;
  user_id: string | null;
  full_name: string;
  contact_number: string | null;
  /** The service's name as the senior saw it when sending; kept even if the service is renamed or removed. */
  service_type: string;
  /** The service this request is for (foreign key to services). Empty for "Not sure" requests, and until migration 202612100006 is run. */
  service_id?: string | null;
  message: string | null;
  status: RequestStatus;
  created_at: string;
  /** Reply written by office staff. Missing until migration 202612100005 is run. */
  staff_reply?: string | null;
  replied_at?: string | null;
};
