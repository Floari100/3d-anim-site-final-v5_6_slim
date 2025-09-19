"use client";
import { useMemo } from "react";
import { usePathname, useRouter } from "next/navigation";
import { locales, type Locale } from "@/i18n/locales";
export default function LanguageSwitcher() {
  const pathname = usePathname() ?? "/de";
  const router = useRouter();
  const parts = useMemo(() => pathname.split("/").filter(Boolean), [pathname]);
  const current: Locale = parts[0] && (locales as readonly string[]).includes(parts[0]) ? (parts[0] as Locale) : "de";
  const toLocalePath = (next: Locale) => `/${next}` + (parts.slice(1).length ? `/${parts.slice(1).join("/")}` : "");
  return (
    <select aria-label="Language" className="bg-white/10 border border-white/15 rounded-md px-2 py-1 text-sm" value={current}
      onChange={(e)=>router.push(toLocalePath(e.target.value as Locale))}>
      <option value="de">DE</option><option value="en">EN</option><option value="fr">FR</option>
    </select>
  );
}