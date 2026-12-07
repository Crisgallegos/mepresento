import type { Metadata } from "next";
import { Benefits } from "@/components/landing/Benefits";
import { DemoSection } from "@/components/landing/DemoSection";
import { FaqSection } from "@/components/landing/FaqSection";
import { FinalCta } from "@/components/landing/FinalCta";
import { Hero } from "@/components/landing/Hero";
import { NfcSection } from "@/components/landing/NfcSection";
import { PricingSection } from "@/components/landing/PricingSection";
import { ProfilePreview } from "@/components/landing/ProfilePreview";
import { ReputationSection } from "@/components/landing/ReputationSection";
import { TrustBar } from "@/components/landing/TrustBar";
import { getLandingServiceOptions } from "@/lib/data/landing-plans";

export const metadata: Metadata = {
  title: {
    absolute: "mepresento | Tu trabajo habla por ti",
  },
  description:
    "Plataforma chilena de identidad digital y reputación profesional para trabajadores independientes. Crea tu perfil profesional, muestra tus trabajos y conecta con nuevos clientes.",
};

export default function HomePage() {
  const serviceOptions = getLandingServiceOptions();

  return (
    <>
      <Hero />
      <TrustBar />
      <DemoSection />
      <PricingSection options={serviceOptions} />
      <Benefits />
      <NfcSection />
      <ProfilePreview />
      <ReputationSection />
      <FaqSection />
      <FinalCta />
    </>
  );
}
