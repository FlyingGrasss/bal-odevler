"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarDays } from "lucide-react";
import { cn } from "@/lib/utils";

export function SiteNav() {
  const pathname = usePathname();
  const active = pathname === "/senaryolar" || pathname.startsWith("/senaryolar/");

  return (
    <nav aria-label="Site menüsü">
      <Link
        href="/senaryolar"
        aria-current={active ? "page" : undefined}
        aria-label="Senaryolar"
        className={cn(
          "inline-flex h-9 items-center gap-1.5 rounded-full px-2.5 text-xs font-bold transition sm:px-3",
          active ? "bg-bal-soft text-bal" : "text-muted hover:bg-black/5 hover:text-ink"
        )}
      >
        <CalendarDays size={15} aria-hidden="true" />
        <span className="hidden sm:inline">Senaryolar</span>
      </Link>
    </nav>
  );
}
