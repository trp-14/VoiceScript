import { JobStatus } from "@/lib/api";

const styles: Record<JobStatus, string> = {
  NEW: "bg-gray-100 text-gray-700",
  ASSIGNED: "bg-blue-100 text-blue-700",
  TRANSCRIBED: "bg-yellow-100 text-yellow-700",
  REVIEWED: "bg-purple-100 text-purple-700",
  COMPLETED: "bg-green-100 text-green-700",
};

export default function StatusBadge({ status }: { status: JobStatus }) {
  return (
    <span className={`px-2 py-0.5 rounded text-xs font-semibold ${styles[status]}`}>
      {status}
    </span>
  );
}
