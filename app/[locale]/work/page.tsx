import { getDictionary } from "@/i18n/get-dictionary";
import { type Locale } from "@/i18n/locales";
import WorkCard from "@/components/WorkCard";

// Static Imports aus /public/portfolio (Dateien bitte genau so ablegen)
import grass from "@/public/portfolio/grass.jpg";
import chess from "@/public/portfolio/chess.jpg";
import perfumeForest from "@/public/portfolio/perfume-forest.jpg";
import perfumeWater from "@/public/portfolio/perfume-water.jpg";
import productDark from "@/public/portfolio/product-dark.jpg";
import heroWide from "@/public/portfolio/hero-wide.jpg";

type Ratio = "16/9" | "4/3" | "1/1" | "21/9";
type Item = { src: any; alt: string; title?: string; ratio?: Ratio };

// 6 Bilder – wir mischen die Ratios für mehr Dynamik
const ITEMS: Item[] = [
  { src: grass,         alt: "Nature grass scene",   title: "Environment Lookdev",  ratio: "4/3"  },
  { src: chess,         alt: "Chess tabletop scene", title: "Product Staging",      ratio: "4/3"  },
  { src: perfumeForest, alt: "Perfume in forest",    title: "Brand Mood",           ratio: "16/9" },
  { src: perfumeWater,  alt: "Perfume on water",     title: "Liquid Simulation",    ratio: "16/9" },
  { src: productDark,   alt: "Product on dark stage",title: "Lighting & Shading",   ratio: "4/3"  },
  { src: heroWide,      alt: "Cinematic wide shot",  title: "Launch Visual",        ratio: "21/9" },
];

export default async function WorkPage({ params }: { params: { locale: Locale } }) {
  const t = await getDictionary(params.locale);

  // Staffelung: Gruppe 0 (oben) ohne Offset, Gruppe 1 leicht, Gruppe 2 stärker
  const offsetClass = (index: number) => {
    const group = Math.floor(index / 2); // 0..2
    return group === 1 ? "md:mt-8" : group === 2 ? "md:mt-16" : "md:mt-0";
  };

  return (
    <div className="max-w-[1400px] mx-auto">
      <h1 className="text-4xl md:text-5xl font-bold mb-3">{t.workPage.title}</h1>
      <p className="text-gray-300 mb-8">{t.workPage.intro}</p>

      {/* 2 Spalten ab md, stufenförmig per margin-top */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {ITEMS.map((it, i) => (
          <div key={i} className={offsetClass(i)}>
            <WorkCard src={it.src} alt={it.alt} title={it.title} ratio={it.ratio} />
          </div>
        ))}
      </div>
    </div>
  );
}
