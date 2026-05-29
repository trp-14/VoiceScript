import { Request, Response } from "express";
import { JobStatus, LocationType } from "@prisma/client";
import prisma from "../lib/prisma";
import { publishJobUpdate } from "../lib/redis";

const STATUS_ORDER: JobStatus[] = [
  "NEW",
  "ASSIGNED",
  "TRANSCRIBED",
  "REVIEWED",
  "COMPLETED",
];

export async function listJobs(_req: Request, res: Response) {
  try {
    const jobs = await prisma.job.findMany({
      include: { reporter: true, editor: true },
      orderBy: { createdAt: "desc" },
    });
    res.json(jobs);
  } catch {
    res.status(500).json({ error: "Gagal mengambil data job" });
  }
}

export async function getJob(req: Request, res: Response) {
  try {
    const id = String(req.params.id);
    const job = await prisma.job.findUnique({
      where: { id },
      include: { reporter: true, editor: true },
    });
    if (!job) return res.status(404).json({ error: "Job tidak ditemukan" });
    res.json(job);
  } catch {
    res.status(500).json({ error: "Gagal mengambil data job" });
  }
}

export async function createJob(req: Request, res: Response) {
  try {
    const { caseName, duration, location, city } = req.body;
    const job = await prisma.job.create({
      data: {
        caseName,
        duration: Number(duration),
        location: location as LocationType,
        city: location === "PHYSICAL" ? city : null,
      },
      include: { reporter: true, editor: true },
    });
    await publishJobUpdate({ type: "job:created", job });
    res.status(201).json(job);
  } catch {
    res.status(500).json({ error: "Gagal membuat job" });
  }
}

export async function updateJob(req: Request, res: Response) {
  try {
    const id = String(req.params.id);
    const job = await prisma.job.findUnique({ where: { id } });
    if (!job) return res.status(404).json({ error: "Job tidak ditemukan" });
    if (job.status !== "NEW") {
      return res.status(400).json({ error: "Hanya job berstatus NEW yang bisa diedit" });
    }

    const { caseName, duration, location, city } = req.body;
    const newLocation = (location ?? job.location) as LocationType;
    const updated = await prisma.job.update({
      where: { id },
      data: {
        caseName: caseName ?? job.caseName,
        duration: duration !== undefined ? Number(duration) : job.duration,
        location: newLocation,
        city: newLocation === "PHYSICAL" ? (city ?? job.city) : null,
      },
      include: { reporter: true, editor: true },
    });

    await publishJobUpdate({ type: "job:updated", job: updated });
    res.json(updated);
  } catch {
    res.status(500).json({ error: "Gagal mengupdate job" });
  }
}

export async function deleteJob(req: Request, res: Response) {
  try {
    const id = String(req.params.id);
    const job = await prisma.job.findUnique({ where: { id } });
    if (!job) return res.status(404).json({ error: "Job tidak ditemukan" });
    if (job.status !== "NEW") {
      return res.status(400).json({ error: "Hanya job berstatus NEW yang bisa dihapus" });
    }

    await prisma.job.delete({ where: { id } });
    res.json({ message: "Job berhasil dihapus" });
  } catch {
    res.status(500).json({ error: "Gagal menghapus job" });
  }
}

export async function assignReporter(req: Request, res: Response) {
  try {
    const id = String(req.params.id);
    const { reporterId } = req.body;
    if (!reporterId) return res.status(400).json({ error: "reporterId wajib diisi" });

    const job = await prisma.job.findUnique({ where: { id } });
    if (!job) return res.status(404).json({ error: "Job tidak ditemukan" });
    if (job.status !== "NEW") {
      return res.status(400).json({ error: "Hanya job berstatus NEW yang bisa di-assign reporter" });
    }

    const reporter = await prisma.reporter.findUnique({ where: { id: reporterId } });
    if (!reporter) return res.status(404).json({ error: "Reporter tidak ditemukan" });
    if (!reporter.available) return res.status(400).json({ error: "Reporter tidak available" });

    const updated = await prisma.job.update({
      where: { id },
      data: { reporterId, status: "ASSIGNED" },
      include: { reporter: true, editor: true },
    });

    await publishJobUpdate({ type: "job:updated", job: updated });
    res.json(updated);
  } catch {
    res.status(500).json({ error: "Gagal assign reporter" });
  }
}

export async function assignEditor(req: Request, res: Response) {
  try {
    const id = String(req.params.id);
    const { editorId } = req.body;
    if (!editorId) return res.status(400).json({ error: "editorId wajib diisi" });

    const job = await prisma.job.findUnique({ where: { id } });
    if (!job) return res.status(404).json({ error: "Job tidak ditemukan" });
    if (job.status !== "TRANSCRIBED") {
      return res.status(400).json({ error: "Hanya job berstatus TRANSCRIBED yang bisa di-assign editor" });
    }

    const editor = await prisma.editor.findUnique({ where: { id: editorId } });
    if (!editor) return res.status(404).json({ error: "Editor tidak ditemukan" });

    const updated = await prisma.job.update({
      where: { id },
      data: { editorId, status: "REVIEWED" },
      include: { reporter: true, editor: true },
    });

    await publishJobUpdate({ type: "job:updated", job: updated });
    res.json(updated);
  } catch {
    res.status(500).json({ error: "Gagal assign editor" });
  }
}

export async function updateStatus(req: Request, res: Response) {
  try {
    const id = String(req.params.id);
    const { status } = req.body;
    if (!status) return res.status(400).json({ error: "status wajib diisi" });

    const job = await prisma.job.findUnique({ where: { id } });
    if (!job) return res.status(404).json({ error: "Job tidak ditemukan" });

    const currentIdx = STATUS_ORDER.indexOf(job.status);
    const nextIdx = STATUS_ORDER.indexOf(status as JobStatus);

    if (nextIdx !== currentIdx + 1) {
      return res.status(400).json({
        error: `Status harus maju satu langkah. Saat ini: ${job.status}, boleh ke: ${STATUS_ORDER[currentIdx + 1] ?? "sudah final"}`,
      });
    }

    if (status === "ASSIGNED" && !job.reporterId) {
      return res.status(400).json({ error: "Assign reporter dulu sebelum ASSIGNED" });
    }

    if (status === "REVIEWED" && !job.editorId) {
      return res.status(400).json({ error: "Assign editor dulu sebelum REVIEWED" });
    }

    const updated = await prisma.job.update({
      where: { id },
      data: { status: status as JobStatus },
      include: { reporter: true, editor: true },
    });

    await publishJobUpdate({ type: "job:updated", job: updated });
    res.json(updated);
  } catch {
    res.status(500).json({ error: "Gagal mengupdate status" });
  }
}

export async function getPayment(req: Request, res: Response) {
  try {
    const id = String(req.params.id);
    const job = await prisma.job.findUnique({
      where: { id },
      include: { reporter: true, editor: true },
    });
    if (!job) return res.status(404).json({ error: "Job tidak ditemukan" });

    const reporterPay = job.reporter ? job.duration * job.reporter.ratePerMinute : 0;
    const editorPay = job.editor ? job.editor.flatFee : 0;

    res.json({
      jobId: job.id,
      caseName: job.caseName,
      duration: job.duration,
      reporter: job.reporter
        ? { name: job.reporter.name, ratePerMinute: job.reporter.ratePerMinute, total: reporterPay }
        : null,
      editor: job.editor
        ? { name: job.editor.name, flatFee: job.editor.flatFee, total: editorPay }
        : null,
      grandTotal: reporterPay + editorPay,
    });
  } catch {
    res.status(500).json({ error: "Gagal menghitung pembayaran" });
  }
}
