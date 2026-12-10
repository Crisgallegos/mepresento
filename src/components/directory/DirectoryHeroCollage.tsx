import Image from "next/image";
import {
  CheckCircle2,
  MessageCircle,
  PenTool,
  Star,
  Wrench,
  Zap,
} from "lucide-react";

/**
 * Collage circular de retratos profesionales con píldoras flotantes sobre la
 * franja azul del encabezado del directorio.
 */
export function DirectoryHeroCollage() {
  return (
    <div
      aria-hidden="true"
      className="relative mx-auto h-[330px] w-[390px] select-none xl:h-[346px] xl:w-[420px]"
    >
      {/* Matriz de puntos decorativa superior izquierda */}
      <div
        className="pointer-events-none absolute -left-2 top-3 h-24 w-20 opacity-70"
        style={{
          backgroundImage:
            "radial-gradient(circle, rgba(37,99,235,0.22) 1.5px, transparent 1.5px)",
          backgroundSize: "10px 10px",
        }}
      />

      {/* Matriz de puntos decorativa inferior derecha */}
      <div
        className="pointer-events-none absolute bottom-1 right-1 h-20 w-24 opacity-65"
        style={{
          backgroundImage:
            "radial-gradient(circle, rgba(37,99,235,0.2) 1.5px, transparent 1.5px)",
          backgroundSize: "10px 10px",
        }}
      />

      {/* Orbes translúcidos de profundidad */}
      <div className="pointer-events-none absolute left-28 top-3 h-16 w-16 rounded-full bg-brand-200/55 blur-[1px]" />
      <div className="pointer-events-none absolute right-2 top-6 h-12 w-12 rounded-full bg-brand-100/80" />
      <div className="pointer-events-none absolute bottom-5 right-10 h-14 w-14 rounded-full bg-brand-200/50" />

      {/* 1. Retrato superior izquierdo (grande) — Electricista + WhatsApp */}
      <div className="absolute left-6 top-1 h-[154px] w-[154px] xl:h-[164px] xl:w-[164px]">
        <div className="relative h-full w-full overflow-hidden rounded-full bg-brand-50 shadow-xl shadow-brand-950/20 ring-[5px] ring-white/90">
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

        {/* Píldora flotante: Electricista · 4.9 */}
        <div className="absolute -right-14 top-4 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-brand-950 shadow-md ring-1 ring-slate-200/70 backdrop-blur-xs">
          <Zap size={12} className="shrink-0 fill-amber-400 text-amber-500" />
          <span>Electricista</span>
          <span className="text-slate-300">·</span>
          <Star size={11} className="shrink-0 fill-amber-400 text-amber-400" />
          <span className="tabular-nums">4.9</span>
        </div>

        {/* Insignia WhatsApp */}
        <span className="absolute bottom-1 right-1 flex h-10 w-10 items-center justify-center rounded-full bg-emerald-500 text-white shadow-lg ring-[3px] ring-white">
          <MessageCircle size={19} className="fill-white/20" />
        </span>
      </div>

      {/* 2. Retrato superior derecho (mediano) — Diseñador */}
      <div className="absolute right-3 top-14 h-[112px] w-[112px] xl:h-[118px] xl:w-[118px]">
        <div className="relative h-full w-full overflow-hidden rounded-full bg-brand-50 shadow-xl shadow-brand-950/20 ring-[4px] ring-white/90">
          <Image
            src="/avatars/matias-vera-disenador.webp"
            alt=""
            width={118}
            height={118}
            sizes="118px"
            priority
            className="h-full w-full object-cover object-top"
          />
        </div>

        {/* Píldora flotante: Diseñador */}
        <div className="absolute -bottom-2 left-1/2 inline-flex -translate-x-1/2 items-center gap-1.5 whitespace-nowrap rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-brand-950 shadow-md ring-1 ring-slate-200/70 backdrop-blur-xs">
          <PenTool size={11} className="shrink-0 text-brand-600" />
          <span>Diseñador</span>
        </div>
      </div>

      {/* 3. Retrato inferior izquierdo (mediano-grande) — Maestro general */}
      <div className="absolute bottom-5 left-2 h-[138px] w-[138px] xl:h-[146px] xl:w-[146px]">
        <div className="relative h-full w-full overflow-hidden rounded-full bg-brand-50 shadow-xl shadow-brand-950/20 ring-[5px] ring-white/90">
          <Image
            src="/avatars/carlos-mendez-electricista.webp"
            alt=""
            width={146}
            height={146}
            sizes="146px"
            className="h-full w-full object-cover object-top"
          />
        </div>

        {/* Píldora flotante: Maestro general · Verificado */}
        <div className="absolute -bottom-2 left-1/2 inline-flex -translate-x-1/2 items-center gap-1.5 whitespace-nowrap rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-brand-950 shadow-md ring-1 ring-slate-200/70 backdrop-blur-xs">
          <Wrench size={11} className="shrink-0 text-slate-600" />
          <span>Maestro general</span>
          <span className="text-slate-300">·</span>
          <CheckCircle2 size={12} className="shrink-0 text-emerald-600" />
          <span className="text-emerald-700">Verificado</span>
        </div>
      </div>

      {/* 4. Retrato inferior derecho (mediano) — Gasfíter · 4.8 */}
      <div className="absolute bottom-4 right-5 h-[122px] w-[122px] xl:h-[130px] xl:w-[130px]">
        <div className="relative h-full w-full overflow-hidden rounded-full bg-brand-50 shadow-xl shadow-brand-950/20 ring-[4px] ring-white/90">
          <Image
            src="/avatars/carmen-sepulveda-pintora.webp"
            alt=""
            width={130}
            height={130}
            sizes="130px"
            className="h-full w-full object-cover object-top"
          />
        </div>

        {/* Píldora flotante: Gasfíter · 4.8 */}
        <div className="absolute -right-2 -top-2 inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-brand-950 shadow-md ring-1 ring-slate-200/70 backdrop-blur-xs">
          <Wrench size={11} className="shrink-0 text-brand-600" />
          <span>Gasfíter</span>
          <span className="text-slate-300">·</span>
          <Star size={11} className="shrink-0 fill-amber-400 text-amber-400" />
          <span className="tabular-nums">4.8</span>
        </div>
      </div>
    </div>
  );
}
