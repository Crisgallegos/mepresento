import { ChevronDown } from "lucide-react";
import { SectionHeader } from "@/components/landing/SectionHeader";

const FAQS = [
  {
    question: "¿Necesito una tarjeta NFC?",
    answer:
      "No. Tu perfil funciona con su enlace y su código QR desde el primer día. La tarjeta es un complemento opcional para compartirlo en persona.",
  },
  {
    question: "¿Mis clientes necesitan instalar una app?",
    answer:
      "No. El perfil se abre en el navegador del teléfono, ya sea acercándolo a la tarjeta, escaneando el código QR o tocando el enlace. Si un teléfono no lee NFC, puede usar el código QR de respaldo.",
  },
  {
    question: "¿Puedo cambiar mis datos después?",
    answer:
      "Sí. Puedes actualizar tus servicios, fotos y datos de contacto cuando quieras. Tu enlace se mantiene igual, así que no necesitas volver a compartirlo.",
  },
  {
    question: "¿Cómo funcionan las opiniones?",
    answer:
      "Después de un trabajo, le envías a tu cliente un enlace personal para que deje su calificación y un comentario. Puedes responder, pero no editar ni borrar lo que escribió.",
  },
  {
    question: "¿Qué pasa si cambio de tarjeta o la pierdo?",
    answer:
      "La tarjeta solo abre tu perfil: tus datos no se guardan en ella. Si la cambias o la pierdes, tu perfil sigue igual y puedes seguir compartiéndolo con tu enlace o código QR.",
  },
  {
    question: "¿mepresento certifica la calidad de los servicios?",
    answer:
      "No. mepresento facilita que los profesionales se presenten y que los clientes los contacten. Las opiniones reflejan la experiencia de cada cliente, pero no son una certificación.",
  },
] as const;

export function FaqSection() {
  return (
    <section aria-labelledby="faq-title" className="bg-white py-20 sm:py-24">
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
        <div className="lg:col-span-4">
          <SectionHeader
            id="faq-title"
            eyebrow="Preguntas frecuentes"
            title="Dudas antes de comenzar"
            description="Respuestas cortas a las dudas más comunes antes de crear tu perfil."
          />
        </div>

        <div className="divide-y divide-slate-200 border-y border-slate-200 lg:col-span-8">
          {FAQS.map((faq) => (
            <details key={faq.question} className="group">
              <summary className="flex cursor-pointer touch-manipulation list-none items-center justify-between gap-4 py-5 text-left text-base font-semibold text-brand-950 transition-colors hover:text-brand-700 motion-reduce:transition-none sm:text-lg [&::-webkit-details-marker]:hidden">
                <span>{faq.question}</span>
                <ChevronDown
                  size={20}
                  aria-hidden="true"
                  className="shrink-0 text-slate-500 transition-transform group-open:rotate-180 motion-reduce:transition-none"
                />
              </summary>
              <p className="max-w-2xl pb-6 pr-8 text-base leading-relaxed text-slate-600">
                {faq.answer}
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
