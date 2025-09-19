import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Inter } from "next/font/google";
import { locales, type Locale } from "@/i18n/locales";
import { getDictionary } from "@/i18n/get-dictionary";
import "../globals.css";
import LanguageSwitcher from "@/components/LanguageSwitcher";
const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
export const metadata: Metadata = { title: "3D Animation Studio – Portfolio & Quotes", description: "Cinematic 3D-Animationen mit Blender. Angebot anfragen." };
export async function generateStaticParams(){ return locales.map(l=>({ locale:l })); }
export default async function LocaleLayout({ children, params }: { children: React.ReactNode; params: { locale: Locale } }){
  const { locale } = params; if(!locales.includes(locale)) notFound(); const t = await getDictionary(locale);
  return (
    <html lang={locale}>
      <body className={inter.variable + " font-sans"}>
        <div className="min-h-dvh">
          <header className="sticky top-0 z-40 border-b border-white/10 bg-[#0B0F14]/80 backdrop-blur">
            <nav className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
              <div className="font-semibold tracking-wide">3D • Studio</div>
              <div className="flex items-center gap-6 text-sm">
                <a className="hover:opacity-80" href={`/${locale}`}>{t.nav.home}</a>
                <a className="hover:opacity-80" href={`/${locale}/work`}>{t.nav.work}</a>
                <a className="hover:opacity-80" href={`/${locale}/contact`}>{t.nav.contact}</a>
              </div>
              <div className="flex items-center gap-3">
                <LanguageSwitcher />
                <a href={`/${locale}/quote`} className="button">{t.nav.quote}</a>
              </div>
            </nav>
          </header>
          <main className="container py-10">{children}</main>
          <footer className="mt-20 border-t border-white/10 py-8 text-center text-sm text-gray-400">© {new Date().getFullYear()} 3D Studio · Blender • Motion Design</footer>
        </div>
      </body>
    </html>
  );
}