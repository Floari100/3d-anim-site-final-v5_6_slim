import { getDictionary } from "@/i18n/get-dictionary";
import { type Locale } from "@/i18n/locales";
import ContactForm from "@/components/ContactForm";

export default async function ContactPage({ params }: { params: { locale: Locale } }) {
  const t = await getDictionary(params.locale);
  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <header className="space-y-2">
        <h1 className="text-3xl md:text-4xl font-bold">{t.contactPage.title}</h1>
        <p className="text-gray-300">{t.contactPage.intro}</p>
      </header>

      <div className="card">
        <ContactForm t={t.contactForm} />
      </div>
    </div>
  );
}
