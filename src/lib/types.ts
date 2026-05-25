import { Timestamp } from "firebase/firestore";

export type Service = {
  id: string;
  name: string;
  description: string;
  price: number;
  duration: number; // in minutes
};

export type JobStatus =
  | "Pending"
  | "Accepted"
  | "Declined"
  | "Arrived"
  | "Started"
  | "Completed";

export type Job = {
  id: string;
  serviceId: string;
  userId: string;
  workerId: string | null;
  bookingDate: Date | Timestamp;
  location: string;
  price: number;
  status: JobStatus;
  beforeImageUrl?: string;
  afterImageUrl?: string;
  createdAt: Date | Timestamp;
  validationCode: string;
};

export type Complaint = {
  id?: string;
  orderId: string;
  userId: string;
  complaintText: string;
  complaintDateTime: Date | Timestamp;
  status: "open" | "in progress" | "resolved";
};
