"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/** Whole days from today (the visitor's clock) to `date` (YYYY-MM-DD). The page is built ahead of
    time, so the number is worked out in the browser; until then, and once the date has passed,
    nothing is shown. */
export default function DaysUntil({ date, label }: { date: string; label: string }) {
  const days = useSyncExternalStore(
    subscribe,
    () => {
      const [y, m, d] = date.split("-").map(Number);
      const now = new Date();
      return Math.ceil((new Date(y, m - 1, d).getTime() - new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime()) / 864e5);
    },
    () => null,
  );
  if (days === null || days <= 0) return null;
  return (
    <p className="lp-clock">
      <b>{days}</b>
      <span>{label}</span>
    </p>
  );
}
