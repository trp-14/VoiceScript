import { Request, Response } from "express";
import prisma from "../lib/prisma";

export async function listReporters(_req: Request, res: Response) {
  try {
    const reporters = await prisma.reporter.findMany({ orderBy: { name: "asc" } });
    res.json(reporters);
  } catch {
    res.status(500).json({ error: "Gagal mengambil data reporter" });
  }
}

export async function createReporter(req: Request, res: Response) {
  try {
    const { name, city, ratePerMinute } = req.body;
    const reporter = await prisma.reporter.create({
      data: { name, city, ratePerMinute: ratePerMinute ?? 2000 },
    });
    res.status(201).json(reporter);
  } catch {
    res.status(500).json({ error: "Gagal membuat reporter" });
  }
}

export async function updateReporter(req: Request, res: Response) {
  try {
    const id = String(req.params.id);
    const reporter = await prisma.reporter.findUnique({ where: { id } });
    if (!reporter) return res.status(404).json({ error: "Reporter tidak ditemukan" });

    const { name, city, ratePerMinute } = req.body;
    const updated = await prisma.reporter.update({
      where: { id },
      data: {
        name: name ?? reporter.name,
        city: city ?? reporter.city,
        ratePerMinute: ratePerMinute ?? reporter.ratePerMinute,
      },
    });
    res.json(updated);
  } catch {
    res.status(500).json({ error: "Gagal mengupdate reporter" });
  }
}

export async function deleteReporter(req: Request, res: Response) {
  try {
    const id = String(req.params.id);
    const reporter = await prisma.reporter.findUnique({ where: { id } });
    if (!reporter) return res.status(404).json({ error: "Reporter tidak ditemukan" });

    const activeJobs = await prisma.job.count({
      where: { reporterId: id, status: { notIn: ["COMPLETED"] } },
    });
    if (activeJobs > 0) {
      return res.status(400).json({ error: "Reporter masih memiliki job aktif, tidak bisa dihapus" });
    }

    await prisma.reporter.delete({ where: { id } });
    res.json({ message: "Reporter berhasil dihapus" });
  } catch {
    res.status(500).json({ error: "Gagal menghapus reporter" });
  }
}

export async function toggleAvailability(req: Request, res: Response) {
  try {
    const id = String(req.params.id);
    const reporter = await prisma.reporter.findUnique({ where: { id } });
    if (!reporter) return res.status(404).json({ error: "Reporter tidak ditemukan" });

    const updated = await prisma.reporter.update({
      where: { id },
      data: { available: !reporter.available },
    });
    res.json(updated);
  } catch {
    res.status(500).json({ error: "Gagal mengubah availability reporter" });
  }
}
