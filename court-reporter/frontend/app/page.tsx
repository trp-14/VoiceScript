"use client";
import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { api, Job, JobStatus } from "@/lib/api";
import StatusBadge from "@/components/StatusBadge";
import CreateJobModal from "@/components/CreateJobModal";
import StatsCharts from "@/components/StatsCharts";
import JobCard from "@/components/JobCard";
import { useJobStream } from "@/lib/useJobStream";

const STATUS_FILTERS: (JobStatus | "ALL")[] = ["ALL", "NEW", "ASSIGNED", "TRANSCRIBED", "REVIEWED", "COMPLETED"];

export default function Dashboard() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [filter, setFilter] = useState<JobStatus | "ALL">("ALL");
  const [loading, setLoading] = useState(true);
  const [isLive, setIsLive] = useState(false);

  const loadJobs = useCallback(async () => {
    setLoading(true);
    try {
      setJobs(await api.jobs.list());
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadJobs(); }, [loadJobs]);

  useJobStream((event) => {
    if (event.type === "connected") {
      setIsLive(event.redis);
      return;
    }
    if (event.type === "job:created") {
      setJobs((prev) => [event.job, ...prev]);
    }
    if (event.type === "job:updated") {
      setJobs((prev) => prev.map((j) => (j.id === event.job.id ? event.job : j)));
    }
  });

  const filtered = filter === "ALL" ? jobs : jobs.filter((j) => j.status === filter);

  const counts = jobs.reduce<Record<string, number>>((acc, j) => {
    acc[j.status] = (acc[j.status] ?? 0) + 1;
    return acc;
  }, {});

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b px-6 py-4 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Court Reporter Workflow</h1>
          <p className="text-sm text-gray-500">Manajemen job transkripsi sidang</p>
        </div>
        <div className="flex items-center gap-3">
          {isLive && (
            <span className="flex items-center gap-1.5 text-xs text-green-600 font-medium">
              <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              Live
            </span>
          )}
          <Link href="/reporters" className="text-sm text-gray-600 hover:text-gray-900">Reporter</Link>
          <Link href="/editors" className="text-sm text-gray-600 hover:text-gray-900">Editor</Link>
          <CreateJobModal onCreated={loadJobs} />
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-8">
        <StatsCharts jobs={jobs} />
        <div className="grid grid-cols-5 gap-3 mb-6">
          {(["NEW", "ASSIGNED", "TRANSCRIBED", "REVIEWED", "COMPLETED"] as JobStatus[]).map((s) => (
            <div key={s} className="bg-white rounded-lg border p-3 text-center">
              <div className="text-2xl font-bold text-gray-900">{counts[s] ?? 0}</div>
              <StatusBadge status={s} />
            </div>
          ))}
        </div>

        <div className="flex gap-2 mb-4 flex-wrap">
          {STATUS_FILTERS.map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                filter === f ? "bg-blue-600 text-white" : "bg-white border text-gray-600 hover:bg-gray-50"
              }`}
            >
              {f === "ALL" ? `Semua (${jobs.length})` : `${f} (${counts[f] ?? 0})`}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="text-center py-12 text-gray-400">Memuat data...</div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-12 text-gray-400">Tidak ada job</div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map((job) => (
              <JobCard key={job.id} job={job} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
