import Image from "next/image";

/**
 * Collage decorativo de retratos ficticios en formas orgánicas para el encabezado del directorio.
 * Usa exclusivamente retratos locales generados en public/avatars/.
 */
export function DirectoryHeroCollage() {
  return (
    <div
      aria-hidden="true"
      className="relative mx-auto h-[300px] w-[320px] select-none xl:h-[320px] xl:w-[348px]"
    >
      {/* 1. Retrato superior izquierdo (grande) + acento brand-600 */}
      <div className="absolute left-2 top-0 h-[154px] w-[154px] xl:h-[164px] xl:w-[164px]">
        <div
          className="absolute -right-4 top-2 h-[84px] w-[72px] rotate-12 bg-brand-600/90"
          style={{ borderRadius: "62% 38% 55% 45% / 44% 58% 42% 56%" }}
        />
        <div
          className="relative h-full w-full overflow-hidden bg-brand-50 shadow-sm ring-4 ring-white"
          style={{ borderRadius: "58% 42% 48% 52% / 52% 45% 55% 48%" }}
        >
          <Image
            src="/avatars/paula-rojas-gasfiter.webp"
            alt=""
            width={164}
            height={164}
            sizes="164px"
            priority
            className="h-full w-full object-cover object-top"
          />
        </div>
      </div>

      {/* 2. Retrato superior derecho (mediano) + acento brand-200 */}
      <div className="absolute right-0 top-[54px] h-[108px] w-[108px] xl:h-[116px] xl:w-[116px]">
        <div
          className="absolute -bottom-3 -left-3 h-[54px] w-[58px] -rotate-12 bg-brand-200"
          style={{ borderRadius: "55% 45% 60% 40% / 50% 60% 40% 50%" }}
        />
        <div
          className="relative h-full w-full overflow-hidden bg-brand-50 shadow-sm ring-4 ring-white"
          style={{ borderRadius: "46% 54% 52% 48% / 54% 46% 54% 46%" }}
        >
          <Image
            src="/avatars/matias-vera-disenador.webp"
            alt=""
            width={116}
            height={116}
            sizes="116px"
            priority
            className="h-full w-full object-cover object-top"
          />
        </div>
      </div>

      {/* 3. Retrato inferior izquierdo (mediano-grande) + acento brand-900 */}
      <div className="absolute bottom-2 left-0 h-[132px] w-[132px] xl:h-[140px] xl:w-[140px]">
        <div
          className="absolute -right-4 top-2 h-[68px] w-[62px] rotate-6 bg-brand-900/90"
          style={{ borderRadius: "50% 50% 45% 55% / 55% 45% 55% 45%" }}
        />
        <div
          className="relative h-full w-full overflow-hidden bg-brand-50 shadow-sm ring-4 ring-white"
          style={{ borderRadius: "52% 48% 44% 56% / 48% 54% 46% 52%" }}
        >
          <Image
            src="/avatars/carlos-mendez-electricista.webp"
            alt=""
            width={140}
            height={140}
            sizes="140px"
            className="h-full w-full object-cover object-top"
          />
        </div>
      </div>

      {/* 4. Retrato inferior derecho (mediano) + acento brand-300 */}
      <div className="absolute bottom-0 right-3 h-[120px] w-[120px] xl:h-[128px] xl:w-[128px]">
        <div
          className="absolute -bottom-2 -right-3 h-[60px] w-[54px] rotate-12 bg-brand-300/80"
          style={{ borderRadius: "45% 55% 62% 38% / 52% 48% 52% 48%" }}
        />
        <div
          className="relative h-full w-full overflow-hidden bg-brand-50 shadow-sm ring-4 ring-white"
          style={{ borderRadius: "48% 52% 55% 45% / 50% 46% 54% 50%" }}
        >
          <Image
            src="/avatars/carmen-sepulveda-pintora.webp"
            alt=""
            width={128}
            height={128}
            sizes="128px"
            className="h-full w-full object-cover object-top"
          />
        </div>
      </div>
    </div>
  );
}

