"use client";

import { useEffect, useState } from "react";
import { Menu, MenuContent, MenuLabel, MenuRadioGroup, MenuRadioItem, MenuTrigger } from "@/components/ui/menu";
import { useChartStore } from "../../store/chart-store";

const ZONES = [
  { value: "Etc/UTC", label: "UTC" },
  { value: "America/New_York", label: "New York" },
  { value: "America/Chicago", label: "Chicago" },
  { value: "Europe/London", label: "London" },
  { value: "Europe/Berlin", label: "Frankfurt" },
  { value: "Africa/Lagos", label: "Lagos" },
  { value: "Asia/Dubai", label: "Dubai" },
  { value: "Asia/Singapore", label: "Singapore" },
  { value: "Asia/Tokyo", label: "Tokyo" },
  { value: "Australia/Sydney", label: "Sydney" },
];

function formatClock(date: Date, timeZone: string) {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone,
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).format(date);
}

export function TimezoneClock() {
  const timezone = useChartStore((state) => state.timezone);
  const setTimezone = useChartStore((state) => state.setTimezone);
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    const tick = () => setNow(new Date());
    const first = setTimeout(tick, 0);
    const timer = setInterval(tick, 1000);
    return () => {
      clearTimeout(first);
      clearInterval(timer);
    };
  }, []);

  const label = ZONES.find((zone) => zone.value === timezone)?.label ?? timezone;

  return (
    <Menu>
      <MenuTrigger
        aria-label={`Chart timezone, current ${label}`}
        className="inline-flex h-6 items-center gap-1.5 rounded-md px-2 font-mono text-[0.6875rem] tabular-nums text-fg-muted transition-colors hover:bg-surface-subtle hover:text-fg"
      >
        {now ? formatClock(now, timezone) : "--:--:--"}
        <span className="text-fg-subtle">{label}</span>
      </MenuTrigger>
      <MenuContent side="top" align="end" className="w-52">
        <MenuLabel>Chart timezone</MenuLabel>
        <MenuRadioGroup value={timezone} onValueChange={setTimezone}>
          {ZONES.map((zone) => (
            <MenuRadioItem key={zone.value} value={zone.value}>
              {zone.label}
            </MenuRadioItem>
          ))}
        </MenuRadioGroup>
      </MenuContent>
    </Menu>
  );
}
