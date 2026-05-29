"use client";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import * as Dialog from "@radix-ui/react-dialog";
import * as Label from "@radix-ui/react-label";
import { useState } from "react";
import { api } from "@/lib/api";

const schema = z
  .object({
    caseName: z.string().min(3, "Minimal 3 karakter"),
    duration: z.number().min(1, "Minimal 1 menit"),
    location: z.enum(["REMOTE", "PHYSICAL"]),
    city: z.string().optional(),
  })
  .refine((d) => d.location === "REMOTE" || (d.city && d.city.length > 0), {
    message: "Kota wajib untuk job fisik",
    path: ["city"],
  });

type FormValues = z.infer<typeof schema>;

export default function CreateJobModal({ onCreated }: { onCreated: () => void }) {
  const [open, setOpen] = useState(false);
  const [serverError, setServerError] = useState("");

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { location: "REMOTE" },
  });

  const location = watch("location");

  async function onSubmit(data: FormValues) {
    setServerError("");
    try {
      await api.jobs.create({
        caseName: data.caseName,
        duration: data.duration,
        location: data.location,
        city: data.location === "PHYSICAL" ? data.city : undefined,
      });
      reset();
      setOpen(false);
      onCreated();
    } catch (err: unknown) {
      setServerError(err instanceof Error ? err.message : "Gagal membuat job");
    }
  }

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger asChild>
        <button className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700">
          + Buat Job
        </button>
      </Dialog.Trigger>

      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/40 z-40" />
        <Dialog.Content className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-50 bg-white rounded-xl shadow-xl p-6 w-full max-w-md">
          <Dialog.Title className="text-lg font-semibold mb-4">Buat Job Baru</Dialog.Title>
          <Dialog.Description className="sr-only">Form untuk membuat job transkripsi baru</Dialog.Description>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {serverError && (
              <p className="text-red-600 text-sm bg-red-50 px-3 py-2 rounded">{serverError}</p>
            )}

            <div>
              <Label.Root className="block text-sm font-medium mb-1" htmlFor="caseName">
                Nama Kasus
              </Label.Root>
              <input
                id="caseName"
                className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                {...register("caseName")}
              />
              {errors.caseName && (
                <p className="text-red-500 text-xs mt-1">{errors.caseName.message}</p>
              )}
            </div>

            <div>
              <Label.Root className="block text-sm font-medium mb-1" htmlFor="duration">
                Durasi (menit)
              </Label.Root>
              <input
                id="duration"
                type="number"
                min={1}
                className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                {...register("duration", { valueAsNumber: true })}
              />
              {errors.duration && (
                <p className="text-red-500 text-xs mt-1">{errors.duration.message}</p>
              )}
            </div>

            <div>
              <Label.Root className="block text-sm font-medium mb-1" htmlFor="location">
                Tipe Lokasi
              </Label.Root>
              <select
                id="location"
                className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                {...register("location")}
              >
                <option value="REMOTE">Remote</option>
                <option value="PHYSICAL">Fisik</option>
              </select>
            </div>

            {location === "PHYSICAL" && (
              <div>
                <Label.Root className="block text-sm font-medium mb-1" htmlFor="city">
                  Kota
                </Label.Root>
                <input
                  id="city"
                  className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  {...register("city")}
                />
                {errors.city && (
                  <p className="text-red-500 text-xs mt-1">{errors.city.message}</p>
                )}
              </div>
            )}

            <div className="flex gap-2 justify-end pt-2">
              <Dialog.Close asChild>
                <button
                  type="button"
                  className="px-4 py-2 text-sm rounded-lg border hover:bg-gray-50"
                >
                  Batal
                </button>
              </Dialog.Close>
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-4 py-2 text-sm rounded-lg bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50"
              >
                {isSubmitting ? "Menyimpan..." : "Simpan"}
              </button>
            </div>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
