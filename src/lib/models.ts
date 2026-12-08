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

export type AssistanceRequest = {
  id: string | number;
  user_id: string | null;
  full_name: string;
  contact_number: string | null;
  service_type: string;
  message: string | null;
  status: RequestStatus;
  created_at: string;
};
