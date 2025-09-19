import Image, { type StaticImageData } from "next/image";

type Ratio = "16/9" | "4/3" | "1/1" | "21/9";

export default function WorkCard({
  src,
  alt,
  title,
  ratio = "16/9",
}: {
  src: string | StaticImageData;
  alt: string;
  title?: string;
  ratio?: Ratio;
}) {
  const ratioClass =
    ratio === "21/9"
      ? "aspect-[21/9]"
      : ratio === "4/3"
      ? "aspect-[4/3]"
      : ratio === "1/1"
      ? "aspect-square"
      : "aspect-[16/9]";

  return (
    <div className="card p-0">
      <div className={`relative overflow-hidden rounded-2xl ${ratioClass}`}>
        <Image
          src={src}
          alt={alt}
          fill
          className="object-cover transition-transform duration-500 will-change-transform hover:scale-[1.03]"
          sizes="(min-width:1280px) 45vw, (min-width:1024px) 50vw, 100vw"
          quality={90}
        />
        {title && (
          <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent p-4">
            <h3 className="text-sm md:text-base font-semibold">{title}</h3>
          </div>
        )}
      </div>
    </div>
  );
}
