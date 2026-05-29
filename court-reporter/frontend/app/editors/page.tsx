"use client";
import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { api, Editor } from "@/lib/api";

export default function EditorsPage() {
  const [editors, setEditors] = useState<Editor[]>([]);
  const [form, setForm] = useState({ name: "", flatFee: "150000" });
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState({ name: "", flatFee: "" });
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setEditors(await api.editors.list());
  }, []);

  useEffect(() => { load(); }, [load]);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    try {
      await api.editors.create({ name: form.name, flatFee: Number(form.flatFee) });
      setForm({ name: "", flatFee: "150000" });
      load();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Gagal");
    }
  }

  function startEdit(ed: Editor) {
    setEditingId(ed.id);
    setEditForm({ name: ed.name, flatFee: String(ed.flatFee) });
    setError("");
  }

  async function saveEdit(id: string) {
    setError("");
    try {
      await api.editors.update(id, { name: editForm.name, flatFee: Number(editForm.flatFee) });
      setEditingId(null);
      load();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Gagal");
    }
  }

  async function doDelete(id: string, name: string) {
    if (!confirm(`Hapus editor "${name}"?`)) return;
    setError("");
    try {
      await api.editors.delete(id);
      load();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Gagal menghapus");
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b px-6 py-4 flex items-center gap-4">
        <Link href="/" className="text-gray-400 hover:text-gray-700 text-sm">← Dashboard</Link>
        <h1 className="text-lg font-semibold text-gray-900">Editor</h1>
      </header>

      <main className="max-w-3xl mx-auto px-6 py-8 space-y-6">
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg px-4 py-3 text-sm">{error}</div>
        )}

        <form onSubmit={submit} className="bg-white rounded-xl border p-6 space-y-4">
          <h2 className="font-semibold text-gray-700">Tambah Editor</h2>
          <div className="grid grid-cols-2 gap-3">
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
              <label className="block text-sm font-medium mb-1">Flat Fee (IDR)</label>
              <input
                type="number"
                min={0}
                className="w-full border rounded-lg px-3 py-2 text-sm"
                value={form.flatFee}
                onChange={(e) => setForm({ ...form, flatFee: e.target.value })}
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
                <th className="text-left px-4 py-3 font-medium text-gray-600">Flat Fee</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {editors.map((ed) =>
                editingId === ed.id ? (
                  <tr key={ed.id} className="bg-blue-50">
                    <td className="px-4 py-2">
                      <input
                        className="w-full border rounded px-2 py-1 text-sm"
                        value={editForm.name}
                        onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                      />
                    </td>
                    <td className="px-4 py-2">
                      <input
                        type="number"
                        min={0}
                        className="w-full border rounded px-2 py-1 text-sm"
                        value={editForm.flatFee}
                        onChange={(e) => setEditForm({ ...editForm, flatFee: e.target.value })}
                      />
                    </td>
                    <td className="px-4 py-2 flex gap-2">
                      <button
                        onClick={() => saveEdit(ed.id)}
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
                  <tr key={ed.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-medium">{ed.name}</td>
                    <td className="px-4 py-3 text-gray-600">Rp {ed.flatFee.toLocaleString("id")}</td>
                    <td className="px-4 py-3 flex gap-2">
                      <button
                        onClick={() => startEdit(ed)}
                        className="px-3 py-1 bg-yellow-100 text-yellow-800 rounded text-xs hover:bg-yellow-200"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => doDelete(ed.id, ed.name)}
                        className="px-3 py-1 bg-red-100 text-red-700 rounded text-xs hover:bg-red-200"
                      >
                        Hapus
                      </button>
                    </td>
                  </tr>
                )
              )}
              {editors.length === 0 && (
                <tr>
                  <td colSpan={3} className="px-4 py-8 text-center text-gray-400">Belum ada editor</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
}
