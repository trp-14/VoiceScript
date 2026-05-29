const BASE = "http://localhost:3001/api";

export type JobStatus = "NEW" | "ASSIGNED" | "TRANSCRIBED" | "REVIEWED" | "COMPLETED";
export type LocationType = "PHYSICAL" | "REMOTE";

export interface Reporter {
  id: string;
  name: string;
  city: string;
  available: boolean;
  ratePerMinute: number;
}

export interface Editor {
  id: string;
  name: string;
  flatFee: number;
}

export interface Job {
  id: string;
  caseName: string;
  duration: number;
  location: LocationType;
  city: string | null;
  status: JobStatus;
  reporter: Reporter | null;
  editor: Editor | null;
  createdAt: string;
}

export interface Payment {
  jobId: string;
  caseName: string;
  duration: number;
  reporter: { name: string; ratePerMinute: number; total: number } | null;
  editor: { name: string; flatFee: number; total: number } | null;
  grandTotal: number;
}

async function req<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(err.error ?? res.statusText);
  }
  return res.json();
}

export const api = {
  jobs: {
    list: () => req<Job[]>("/jobs"),
    get: (id: string) => req<Job>(`/jobs/${id}`),
    create: (data: { caseName: string; duration: number; location: LocationType; city?: string }) =>
      req<Job>("/jobs", { method: "POST", body: JSON.stringify(data) }),
    update: (id: string, data: { caseName?: string; duration?: number; location?: LocationType; city?: string | null }) =>
      req<Job>(`/jobs/${id}`, { method: "PUT", body: JSON.stringify(data) }),
    delete: (id: string) => req<{ message: string }>(`/jobs/${id}`, { method: "DELETE" }),
    assignReporter: (id: string, reporterId: string) =>
      req<Job>(`/jobs/${id}/assign-reporter`, { method: "POST", body: JSON.stringify({ reporterId }) }),
    assignEditor: (id: string, editorId: string) =>
      req<Job>(`/jobs/${id}/assign-editor`, { method: "POST", body: JSON.stringify({ editorId }) }),
    updateStatus: (id: string, status: JobStatus) =>
      req<Job>(`/jobs/${id}/status`, { method: "PATCH", body: JSON.stringify({ status }) }),
    payment: (id: string) => req<Payment>(`/jobs/${id}/payment`),
  },
  reporters: {
    list: () => req<Reporter[]>("/reporters"),
    create: (data: { name: string; city: string; ratePerMinute?: number }) =>
      req<Reporter>("/reporters", { method: "POST", body: JSON.stringify(data) }),
    update: (id: string, data: { name?: string; city?: string; ratePerMinute?: number }) =>
      req<Reporter>(`/reporters/${id}`, { method: "PUT", body: JSON.stringify(data) }),
    delete: (id: string) => req<{ message: string }>(`/reporters/${id}`, { method: "DELETE" }),
    toggleAvailability: (id: string) =>
      req<Reporter>(`/reporters/${id}/availability`, { method: "PATCH" }),
  },
  editors: {
    list: () => req<Editor[]>("/editors"),
    create: (data: { name: string; flatFee?: number }) =>
      req<Editor>("/editors", { method: "POST", body: JSON.stringify(data) }),
    update: (id: string, data: { name?: string; flatFee?: number }) =>
      req<Editor>(`/editors/${id}`, { method: "PUT", body: JSON.stringify(data) }),
    delete: (id: string) => req<{ message: string }>(`/editors/${id}`, { method: "DELETE" }),
  },
};
