import { getDictionary } from "@/i18n/get-dictionary";
import { type Locale } from "@/i18n/locales";
import QuoteWizard from "@/components/QuoteWizard";

export default async function QuotePage({ params }: { params: { locale: Locale } }) {
  const t = await getDictionary(params.locale); // lädt de/en/fr
  return (
    <div className="max-w-3xl mx-auto">
      <h1 className="text-3xl md:text-4xl font-bold mb-6">{t.quotePage.title}</h1>
      <p className="text-gray-300 mb-6">{t.quotePage.subtitle}</p>

      {/* WICHTIG: das richtige Sub-Objekt übergeben */}
      <QuoteWizard t={t.qw} />
    </div>
  );
}
