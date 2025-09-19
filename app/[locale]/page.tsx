import { getDictionary } from "@/i18n/get-dictionary";
import { type Locale } from "@/i18n/locales";
import ClipStripe from "@/components/ClipStripe";
export default async function HomePage({ params }: { params: { locale: Locale } }) {
  const { locale } = params; const t = await getDictionary(locale);
  return (
    <div className="space-y-0">
      <section className="py-24 md:py-36 text-center">
        <h1 className="hero-title text-5xl md:text-7xl font-extrabold tracking-tight uppercase">{t.hero.title}</h1>
        <p className="mx-auto mt-6 max-w-3xl text-lg text-gray-300">{t.hero.subtitle}</p>
        <div className="mt-8 flex items-center justify-center gap-3">
          <a className="button" href={`/${locale}/quote`}>{t.cta.quote}</a>
          <a className="button-secondary" href={`/${locale}/work`}>{t.cta.portfolio}</a>
        </div>
      </section>
      <ClipStripe side="right" src="/clips/0121-0240.mp4" title={t.stripes.s1.title} bullets={[t.stripes.s1.b1, t.stripes.s1.b2, t.stripes.s1.b3]} />
      <ClipStripe side="left"  src="/clips/0830.mp4"       title={t.stripes.s2.title} bullets={[t.stripes.s2.b1, t.stripes.s2.b2, t.stripes.s2.b3]} />
      <ClipStripe side="right" src="/clips/headset0001-0180.mp4" title={t.stripes.s3.title} bullets={[t.stripes.s3.b1, t.stripes.s3.b2, t.stripes.s3.b3]} />
      <section className="full-bleed border-t border-white/10">
        <div className="mx-auto max-w-4xl px-6 py-16 md:py-24 text-center">
          <h2 className="text-2xl md:text-3xl font-bold">{t.final.title}</h2>
          <p className="mt-4 text-gray-300">{t.final.text}</p>
          <div className="mt-8 flex items-center justify-center gap-3">
            <a className="button" href={`/${locale}/quote`}>{t.nav.quote}</a>
            <a className="button-secondary" href={`/${locale}/contact`}>Contact</a>
          </div>
        </div>
      </section>
    </div>
  );
}