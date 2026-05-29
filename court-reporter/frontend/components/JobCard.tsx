"use client";
import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import Link from "next/link";
import { Job } from "@/lib/api";

export default function JobCard({ job }: { job: Job }) {
  const cardRef = useRef<HTMLDivElement>(null);
  const badgeRef = useRef<HTMLSpanElement>(null);

  // Animasi mount — fade + slide dari bawah
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from(cardRef.current, {
        opacity: 0,
        y: 15,
        duration: 0.4,
        ease: "power2.out",
        clearProps: "all",
      });
    }, cardRef);

    return () => ctx.revert();
  }, []);

  // Animasi badge saat status berubah (triggered oleh real-time update)
  useEffect(() => {
    if (badgeRef.current) {
      gsap.fromTo(
        badgeRef.current,
        { scale: 0.85, opacity: 0.4 },
        { scale: 1, opacity: 1, duration: 0.3, ease: "back.out(1.7)" }
      );
    }
  }, [job.status]);

  return (
    <div
      ref={cardRef}
      className="p-4 bg-white border border-slate-200 rounded-lg shadow-sm will-change-transform hover:shadow-md transition-shadow"
    >
      <div className="flex justify-between items-start gap-2">
        <h3 className="font-semibold text-slate-900 text-sm leading-snug">{job.caseName}</h3>
        <span
          ref={badgeRef}
          className={`shrink-0 px-2.5 py-0.5 rounded-full text-xs font-medium status-${job.status.toLowerCase()}`}
        >
          {job.status}
        </span>
      </div>

      <div className="mt-2 space-y-1 text-xs text-slate-500">
        <p>{job.duration} menit · {job.location === "PHYSICAL" ? `Fisik – ${job.city}` : "Remote"}</p>
        {job.reporter && <p>Reporter: <span className="text-slate-700">{job.reporter.name}</span></p>}
        {job.editor && <p>Editor: <span className="text-slate-700">{job.editor.name}</span></p>}
      </div>

      <div className="mt-3 flex justify-end">
        <Link href={`/jobs/${job.id}`} className="text-xs text-blue-600 hover:underline">
          Detail →
        </Link>
      </div>
    </div>
  );
}
