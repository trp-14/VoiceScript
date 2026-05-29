"use client";
import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { api, Reporter } from "@/lib/api";

type EditForm = { name: string; city: string; ratePerMinute: string };

export default function ReportersPage() {
  const [reporters, setReporters] = useState<Reporter[]>([]);
  const [form, setForm] = useState({ name: "", city: "", ratePerMinute: "2000" });
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<EditForm>({ name: "", city: "", ratePerMinute: "" });
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setReporters(await api.reporters.list());
  }, []);

  useEffect(() => { load(); }, [load]);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    try {
      await api.reporters.create({
        name: form.name,
        city: form.city,
        ratePerMinute: Number(form.ratePerMinute),
      });
      setForm({ name: "", city: "", ratePerMinute: "2000" });
      load();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Gagal");
    }
  }

  function startEdit(r: Reporter) {
    setEditingId(r.id);
    setEditForm({ name: r.name, city: r.city, ratePerMinute: String(r.ratePerMinute) });
    setError("");
  }

  async function saveEdit(id: string) {
    setError("");
    try {
      await api.reporters.update(id, {
        name: editForm.name,
        city: editForm.city,
        ratePerMinute: Number(editForm.ratePerMinute),
      });
      setEditingId(null);
      load();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Gagal");
    }
  }

  async function doDelete(id: string, name: string) {
    if (!confirm(`Hapus reporter "${name}"?`)) return;
    setError("");
    try {
      await api.reporters.delete(id);
      load();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Gagal menghapus");
    }
  }

  async function doToggle(id: string) {
    setError("");
    try {
      await api.reporters.toggleAvailability(id);
      load();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Gagal");
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b px-6 py-4 flex items-center gap-4">
        <Link href="/" className="text-gray-400 hover:text-gray-700 text-sm">← Dashboard</Link>
        <h1 className="text-lg font-semibold text-gray-900">Reporter</h1>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-8 space-y-6">
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg px-4 py-3 text-sm">{error}</div>
        )}

        <form onSubmit={submit} className="bg-white rounded-xl border p-6 space-y-4">
          <h2 className="font-semibold text-gray-700">Tambah Reporter</h2>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-sm font-medium mb-1">Nama</label>
              <input
                className="w-full border rounded-lg px-3 py-2 text-sm"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Kota</label>
              <input
                className="w-full border rounded-lg px-3 py-2 text-sm"
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Rate/menit (IDR)</label>
              <input
                type="number"
                min={0}
                className="w-full border rounded-lg px-3 py-2 text-sm"
                value={form.ratePerMinute}
                onChange={(e) => setForm({ ...form, ratePerMinute: e.target.value })}
              />
            </div>
          </div>
          <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700">
            Tambah
          </button>
        </form>

        <div className="bg-white rounded-xl border overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Nama</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Kota</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Rate/mnt</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Status</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {reporters.map((r) =>
                editingId === r.id ? (
                  <tr key={r.id} className="bg-blue-50">
                    <td className="px-4 py-2">
                      <input
                        className="w-full border rounded px-2 py-1 text-sm"
                        value={editForm.name}
                        onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                      />
                    </td>
                    <td className="px-4 py-2">
                      <input
                        className="w-full border rounded px-2 py-1 text-sm"
                        value={editForm.city}
                        onChange={(e) => setEditForm({ ...editForm, city: e.target.value })}
                      />
                    </td>
                    <td className="px-4 py-2">
                      <input
                        type="number"
                        min={0}
                        className="w-full border rounded px-2 py-1 text-sm"
                        value={editForm.ratePerMinute}
                        onChange={(e) => setEditForm({ ...editForm, ratePerMinute: e.target.value })}
                      />
                    </td>
                    <td className="px-4 py-2 text-gray-400 text-xs">—</td>
                    <td className="px-4 py-2 flex gap-2">
                      <button
                        onClick={() => saveEdit(r.id)}
                        className="px-3 py-1 bg-green-600 text-white rounded text-xs hover:bg-green-700"
                      >
                        Simpan
                      </button>
                      <button
                        onClick={() => setEditingId(null)}
                        className="px-3 py-1 bg-gray-200 text-gray-700 rounded text-xs hover:bg-gray-300"
                      >
                        Batal
                      </button>
                    </td>
                  </tr>
                ) : (
                  <tr key={r.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-medium">{r.name}</td>
                    <td className="px-4 py-3 text-gray-600">{r.city}</td>
                    <td className="px-4 py-3 text-gray-600">Rp {r.ratePerMinute.toLocaleString("id")}</td>
                    <td className="px-4 py-3">
                      <button
                        onClick={() => doToggle(r.id)}
                        className={`px-2 py-0.5 rounded text-xs font-semibold ${r.available ? "bg-green-100 text-green-700 hover:bg-green-200" : "bg-red-100 text-red-700 hover:bg-red-200"}`}
                      >
                        {r.available ? "Available" : "Tidak Available"}
                      </button>
                    </td>
                    <td className="px-4 py-3 flex gap-2">
                      <button
                        onClick={() => startEdit(r)}
                        className="px-3 py-1 bg-yellow-100 text-yellow-800 rounded text-xs hover:bg-yellow-200"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => doDelete(r.id, r.name)}
                        className="px-3 py-1 bg-red-100 text-red-700 rounded text-xs hover:bg-red-200"
                      >
                        Hapus
                      </button>
                    </td>
                  </tr>
                )
              )}
              {reporters.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-gray-400">Belum ada reporter</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
}
