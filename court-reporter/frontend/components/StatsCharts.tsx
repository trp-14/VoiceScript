"use client";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import { Job, JobStatus } from "@/lib/api";

const STATUS_COLORS: Record<JobStatus, string> = {
  NEW: "#6b7280",
  ASSIGNED: "#3b82f6",
  TRANSCRIBED: "#eab308",
  REVIEWED: "#a855f7",
  COMPLETED: "#22c55e",
};

const ALL_STATUSES: JobStatus[] = ["NEW", "ASSIGNED", "TRANSCRIBED", "REVIEWED", "COMPLETED"];

interface Props {
  jobs: Job[];
}

export default function StatsCharts({ jobs }: Props) {
  const statusData = ALL_STATUSES.map((s) => ({
    name: s,
    count: jobs.filter((j) => j.status === s).length,
  }));

  const pieData = statusData.filter((d) => d.count > 0);

  const paymentByStatus = ALL_STATUSES.map((s) => {
    const total = jobs
      .filter((j) => j.status === s && j.reporter)
      .reduce((sum, j) => sum + j.duration * (j.reporter!.ratePerMinute), 0);
    return { name: s, total };
  }).filter((d) => d.total > 0);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
      <div className="bg-white rounded-xl border p-4">
        <h3 className="text-sm font-semibold text-gray-600 mb-3">Distribusi Job per Status</h3>
        <ResponsiveContainer width="100%" height={300}>
          <PieChart>
            <Pie
              data={pieData}
              dataKey="count"
              nameKey="name"
              cx="50%"
              cy="50%"
              outerRadius={70}
              label={({ name, payload }) => `${name}: ${(payload as { count: number })?.count ?? 0}`}
              labelLine={false}
            >
              {pieData.map((entry) => (
                <Cell key={entry.name} fill={STATUS_COLORS[entry.name as JobStatus]} />
              ))}
            </Pie>
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      </div>

      <div className="bg-white rounded-xl border p-4">
        <h3 className="text-sm font-semibold text-gray-600 mb-3">
          Estimasi Bayar Reporter (IDR)
        </h3>
        <ResponsiveContainer width="100%" height={180}>
          <BarChart data={paymentByStatus} margin={{ top: 4, right: 8, left: 0, bottom: 0 }}>
            <XAxis dataKey="name" tick={{ fontSize: 11 }} />
            <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`} />
            <Tooltip
              formatter={(v) => [`Rp ${Number(v).toLocaleString("id")}`, "Total"]}
            />
            <Bar dataKey="total" radius={[4, 4, 0, 0]}>
              {paymentByStatus.map((entry) => (
                <Cell key={entry.name} fill={STATUS_COLORS[entry.name as JobStatus]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
