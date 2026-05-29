"use client";
import { useEffect, useRef } from "react";
import { Job } from "./api";

type StreamEvent =
  | { type: "job:created"; job: Job }
  | { type: "job:updated"; job: Job }
  | { type: "connected"; redis: boolean };

export function useJobStream(onEvent: (event: StreamEvent) => void) {
  const cbRef = useRef(onEvent);
  cbRef.current = onEvent;

  useEffect(() => {
    const es = new EventSource("http://localhost:3001/api/stream");

    es.onmessage = (e) => {
      try {
        const parsed: StreamEvent = JSON.parse(e.data);
        cbRef.current(parsed);
      } catch {}
    };

    es.onerror = () => {
      es.close();
    };

    return () => es.close();
  }, []);
}
