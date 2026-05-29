"use client";
import { useEffect, useState, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import { api, Job, Reporter, Editor, Payment, JobStatus, LocationType } from "@/lib/api";
import StatusBadge from "@/components/StatusBadge";

const NEXT_STATUS: Partial<Record<JobStatus, JobStatus>> = {
  NEW: "ASSIGNED",
  ASSIGNED: "TRANSCRIBED",
  TRANSCRIBED: "REVIEWED",
  REVIEWED: "COMPLETED",
};

export default function JobDetail() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();

  const [job, setJob] = useState<Job | null>(null);
  const [reporters, setReporters] = useState<Reporter[]>([]);
  const [editors, setEditors] = useState<Editor[]>([]);
  const [payment, setPayment] = useState<Payment | null>(null);
  const [selectedReporter, setSelectedReporter] = useState("");
  const [selectedEditor, setSelectedEditor] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [editForm, setEditForm] = useState({ caseName: "", duration: "", location: "PHYSICAL" as LocationType, city: "" });

  const loadJob = useCallback(async () => {
    const [j, r, e] = await Promise.all([
      api.jobs.get(id),
      api.reporters.list(),
      api.editors.list(),
    ]);
    setJob(j);
    setReporters(r);
    setEditors(e);
    setLoading(false);
  }, [id]);

  useEffect(() => { loadJob(); }, [loadJob]);

  async function loadPayment() {
    const p = await api.jobs.payment(id);
    setPayment(p);
  }

  async function doAssignReporter() {
    if (!selectedReporter) return;
    try {
      setError("");
      const updated = await api.jobs.assignReporter(id, selectedReporter);
      setJob(updated);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Gagal");
    }
  }

  async function doAssignEditor() {
    if (!selectedEditor) return;
    try {
      setError("");
      const updated = await api.jobs.assignEditor(id, selectedEditor);
      setJob(updated);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Gagal");
    }
  }

  function startEdit() {
    if (!job) return;
    setEditForm({
      caseName: job.caseName,
      duration: String(job.duration),
      location: job.location,
      city: job.city ?? "",
    });
    setEditing(true);
    setError("");
  }

  async function saveEdit() {
    if (!job) return;
    try {
      setError("");
      const updated = await api.jobs.update(id, {
        caseName: editForm.caseName,
        duration: Number(editForm.duration),
        location: editForm.location,
        city: editForm.location === "PHYSICAL" ? editForm.city : null,
      });
      setJob(updated);
      setEditing(false);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Gagal menyimpan");
    }
  }

  async function doDelete() {
    if (!job) return;
    if (!confirm(`Hapus job "${job.caseName}"? Tindakan ini tidak bisa dibatalkan.`)) return;
    try {
      setError("");
      await api.jobs.delete(id);
      router.push("/");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Gagal menghapus");
    }
  }

  async function doAdvanceStatus() {
    if (!job) return;
    const next = NEXT_STATUS[job.status];
    if (!next) return;
    try {
      setError("");
      const updated = await api.jobs.updateStatus(id, next);
      setJob(updated);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Gagal");
    }
  }

  if (loading) return <div className="p-8 text-gray-400">Memuat...</div>;
  if (!job) return <div className="p-8 text-red-500">Job tidak ditemukan</div>;

  const nextStatus = NEXT_STATUS[job.status];
  const availableReporters = reporters.filter((r) => r.available);

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b px-6 py-4 flex items-center gap-4">
        <button onClick={() => router.push("/")} className="text-gray-400 hover:text-gray-700 text-sm">
          ← Dashboard
        </button>
        <h1 className="text-lg font-semibold text-gray-900">{job.caseName}</h1>
        <StatusBadge status={job.status} />
      </header>

      <main className="max-w-3xl mx-auto px-6 py-8 space-y-6">
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg px-4 py-3 text-sm">
            {error}
          </div>
        )}

        <div className="bg-white rounded-xl border p-6 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-gray-700">Info Job</h2>
            {job.status === "NEW" && !editing && (
              <div className="flex gap-2">
                <button
                  onClick={startEdit}
                  className="px-3 py-1 bg-yellow-100 text-yellow-800 rounded text-xs hover:bg-yellow-200"
                >
                  Edit
                </button>
                <button
                  onClick={doDelete}
                  className="px-3 py-1 bg-red-100 text-red-700 rounded text-xs hover:bg-red-200"
                >
                  Hapus Job
                </button>
              </div>
            )}
          </div>

          {editing ? (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Nama Kasus</label>
                  <input
                    className="w-full border rounded px-2 py-1.5 text-sm"
                    value={editForm.caseName}
                    onChange={(e) => setEditForm({ ...editForm, caseName: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Durasi (menit)</label>
                  <input
                    type="number"
                    min={1}
                    className="w-full border rounded px-2 py-1.5 text-sm"
                    value={editForm.duration}
                    onChange={(e) => setEditForm({ ...editForm, duration: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Lokasi</label>
                  <select
                    className="w-full border rounded px-2 py-1.5 text-sm"
                    value={editForm.location}
                    onChange={(e) => setEditForm({ ...editForm, location: e.target.value as LocationType })}
                  >
                    <option value="PHYSICAL">Fisik</option>
                    <option value="REMOTE">Remote</option>
                  </select>
                </div>
                {editForm.location === "PHYSICAL" && (
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Kota</label>
                    <input
                      className="w-full border rounded px-2 py-1.5 text-sm"
                      value={editForm.city}
                      onChange={(e) => setEditForm({ ...editForm, city: e.target.value })}
                    />
                  </div>
                )}
              </div>
              <div className="flex gap-2">
                <button
                  onClick={saveEdit}
                  className="px-4 py-1.5 bg-green-600 text-white rounded text-sm hover:bg-green-700"
                >
                  Simpan
                </button>
                <button
                  onClick={() => setEditing(false)}
                  className="px-4 py-1.5 bg-gray-200 text-gray-700 rounded text-sm hover:bg-gray-300"
                >
                  Batal
                </button>
              </div>
            </div>
          ) : (
            <dl className="grid grid-cols-2 gap-y-2 text-sm">
              <dt className="text-gray-500">Durasi</dt>
              <dd>{job.duration} menit</dd>
              <dt className="text-gray-500">Lokasi</dt>
              <dd>{job.location === "PHYSICAL" ? `Fisik – ${job.city}` : "Remote"}</dd>
              <dt className="text-gray-500">Reporter</dt>
              <dd>{job.reporter?.name ?? "Belum assign"}</dd>
              <dt className="text-gray-500">Editor</dt>
              <dd>{job.editor?.name ?? "Belum assign"}</dd>
            </dl>
          )}
        </div>

        {job.status === "NEW" && (
          <div className="bg-white rounded-xl border p-6 space-y-3">
            <h2 className="font-semibold text-gray-700">Assign Reporter</h2>
            <div className="flex gap-2">
              <select
                className="flex-1 border rounded-lg px-3 py-2 text-sm"
                value={selectedReporter}
                onChange={(e) => setSelectedReporter(e.target.value)}
              >
                <option value="">Pilih reporter...</option>
                {availableReporters.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name} – {r.city} (Rp {r.ratePerMinute.toLocaleString("id")}/mnt)
                  </option>
                ))}
              </select>
              <button
                onClick={doAssignReporter}
                disabled={!selectedReporter}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700 disabled:opacity-40"
              >
                Assign
              </button>
            </div>
          </div>
        )}

        {job.status === "TRANSCRIBED" && (
          <div className="bg-white rounded-xl border p-6 space-y-3">
            <h2 className="font-semibold text-gray-700">Assign Editor</h2>
            <div className="flex gap-2">
              <select
                className="flex-1 border rounded-lg px-3 py-2 text-sm"
                value={selectedEditor}
                onChange={(e) => setSelectedEditor(e.target.value)}
              >
                <option value="">Pilih editor...</option>
                {editors.map((e) => (
                  <option key={e.id} value={e.id}>
                    {e.name} – Rp {e.flatFee.toLocaleString("id")}/job
                  </option>
                ))}
              </select>
              <button
                onClick={doAssignEditor}
                disabled={!selectedEditor}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700 disabled:opacity-40"
              >
                Assign
              </button>
            </div>
          </div>
        )}

        {nextStatus && (
          <div className="bg-white rounded-xl border p-6 flex items-center justify-between">
            <div>
              <p className="font-semibold text-gray-700">Majukan Status</p>
              <p className="text-sm text-gray-500">
                {job.status} → <span className="font-medium">{nextStatus}</span>
              </p>
            </div>
            <button
              onClick={doAdvanceStatus}
              className="px-4 py-2 bg-green-600 text-white rounded-lg text-sm hover:bg-green-700"
            >
              Konfirmasi
            </button>
          </div>
        )}

        <div className="bg-white rounded-xl border p-6 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-gray-700">Kalkulasi Pembayaran</h2>
            <button
              onClick={loadPayment}
              className="text-sm text-blue-600 hover:underline"
            >
              Hitung
            </button>
          </div>
          {payment && (
            <div className="space-y-2 text-sm">
              {payment.reporter && (
                <div className="flex justify-between">
                  <span className="text-gray-600">
                    Reporter ({payment.reporter.name}) — {payment.duration} mnt × Rp {payment.reporter.ratePerMinute.toLocaleString("id")}
                  </span>
                  <span className="font-medium">Rp {payment.reporter.total.toLocaleString("id")}</span>
                </div>
              )}
              {payment.editor && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Editor ({payment.editor.name}) — flat fee</span>
                  <span className="font-medium">Rp {payment.editor.total.toLocaleString("id")}</span>
                </div>
              )}
              <div className="flex justify-between border-t pt-2 font-semibold">
                <span>Total</span>
                <span>Rp {payment.grandTotal.toLocaleString("id")}</span>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
