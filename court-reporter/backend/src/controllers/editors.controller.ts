import { Request, Response } from "express";
import prisma from "../lib/prisma";

export async function listEditors(_req: Request, res: Response) {
  try {
    const editors = await prisma.editor.findMany({ orderBy: { name: "asc" } });
    res.json(editors);
  } catch {
    res.status(500).json({ error: "Gagal mengambil data editor" });
  }
}

export async function createEditor(req: Request, res: Response) {
  try {
    const { name, flatFee } = req.body;
    const editor = await prisma.editor.create({
      data: { name, flatFee: flatFee ?? 150000 },
    });
    res.status(201).json(editor);
  } catch {
    res.status(500).json({ error: "Gagal membuat editor" });
  }
}

export async function updateEditor(req: Request, res: Response) {
  try {
    const id = String(req.params.id);
    const editor = await prisma.editor.findUnique({ where: { id } });
    if (!editor) return res.status(404).json({ error: "Editor tidak ditemukan" });

    const { name, flatFee } = req.body;
    const updated = await prisma.editor.update({
      where: { id },
      data: {
        name: name ?? editor.name,
        flatFee: flatFee ?? editor.flatFee,
      },
    });
    res.json(updated);
  } catch {
    res.status(500).json({ error: "Gagal mengupdate editor" });
  }
}

export async function deleteEditor(req: Request, res: Response) {
  try {
    const id = String(req.params.id);
    const editor = await prisma.editor.findUnique({ where: { id } });
    if (!editor) return res.status(404).json({ error: "Editor tidak ditemukan" });

    const activeJobs = await prisma.job.count({
      where: { editorId: id, status: { notIn: ["COMPLETED"] } },
    });
    if (activeJobs > 0) {
      return res.status(400).json({ error: "Editor masih memiliki job aktif, tidak bisa dihapus" });
    }

    await prisma.editor.delete({ where: { id } });
    res.json({ message: "Editor berhasil dihapus" });
  } catch {
    res.status(500).json({ error: "Gagal menghapus editor" });
  }
}
