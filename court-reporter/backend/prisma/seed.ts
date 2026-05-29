import { PrismaClient, LocationType } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  await prisma.job.deleteMany();
  await prisma.reporter.deleteMany();
  await prisma.editor.deleteMany();

  const reporters = await Promise.all([
    prisma.reporter.create({
      data: { name: "Budi Santoso", city: "Jakarta", ratePerMinute: 2000 },
    }),
    prisma.reporter.create({
      data: { name: "Sari Dewi", city: "Surabaya", ratePerMinute: 2000 },
    }),
    prisma.reporter.create({
      data: { name: "Andi Pratama", city: "Jakarta", ratePerMinute: 2500 },
    }),
  ]);

  const editors = await Promise.all([
    prisma.editor.create({ data: { name: "Rina Cahaya", flatFee: 150000 } }),
    prisma.editor.create({ data: { name: "Doni Kusuma", flatFee: 175000 } }),
  ]);

  await Promise.all([
    prisma.job.create({
      data: {
        caseName: "Kasus Korupsi PT Maju Jaya",
        duration: 90,
        location: LocationType.PHYSICAL,
        city: "Jakarta",
        status: "NEW",
      },
    }),
    prisma.job.create({
      data: {
        caseName: "Sengketa Tanah Surabaya",
        duration: 60,
        location: LocationType.PHYSICAL,
        city: "Surabaya",
        status: "ASSIGNED",
        reporterId: reporters[1].id,
      },
    }),
    prisma.job.create({
      data: {
        caseName: "Gugatan Perdata Online",
        duration: 45,
        location: LocationType.REMOTE,
        status: "TRANSCRIBED",
        reporterId: reporters[0].id,
      },
    }),
    prisma.job.create({
      data: {
        caseName: "Perkara Warisan Bandung",
        duration: 120,
        location: LocationType.PHYSICAL,
        city: "Bandung",
        status: "REVIEWED",
        reporterId: reporters[2].id,
        editorId: editors[0].id,
      },
    }),
    prisma.job.create({
      data: {
        caseName: "Kasus Penipuan Digital",
        duration: 75,
        location: LocationType.REMOTE,
        status: "COMPLETED",
        reporterId: reporters[0].id,
        editorId: editors[1].id,
      },
    }),
  ]);

  console.log("Seed selesai.");
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
