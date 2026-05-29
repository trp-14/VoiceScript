import { z } from "zod";

export const createJobSchema = z.object({
  caseName: z.string().min(1, "caseName wajib diisi").max(255),
  duration: z.coerce.number().int().positive("duration harus lebih dari 0"),
  location: z.enum(["PHYSICAL", "REMOTE"]),
  city: z.string().min(1).max(100).optional(),
}).refine((d) => d.location !== "PHYSICAL" || !!d.city, {
  message: "city wajib untuk job fisik",
  path: ["city"],
});

export const updateJobSchema = z.object({
  caseName: z.string().min(1).max(255).optional(),
  duration: z.coerce.number().int().positive().optional(),
  location: z.enum(["PHYSICAL", "REMOTE"]).optional(),
  city: z.string().min(1).max(100).nullish(),
}).refine(
  (d) => !(d.location === "PHYSICAL" && d.city == null),
  { message: "city wajib untuk job fisik", path: ["city"] }
);

export const createReporterSchema = z.object({
  name: z.string().min(1, "name wajib diisi").max(100),
  city: z.string().min(1, "city wajib diisi").max(100),
  ratePerMinute: z.coerce.number().int().nonnegative().optional(),
});

export const updateReporterSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  city: z.string().min(1).max(100).optional(),
  ratePerMinute: z.coerce.number().int().nonnegative().optional(),
});

export const createEditorSchema = z.object({
  name: z.string().min(1, "name wajib diisi").max(100),
  flatFee: z.coerce.number().int().nonnegative().optional(),
});

export const updateEditorSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  flatFee: z.coerce.number().int().nonnegative().optional(),
});
