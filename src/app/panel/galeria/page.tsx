import type { Metadata } from "next";
import { GalleryManager } from "@/components/panel/GalleryManager";
import { getRealPanelBundle } from "@/lib/data/panel-real";

export const metadata: Metadata = {
  title: "Tus trabajos",
};

export default async function PanelGalleryPage() {
  const { professional, gallery, limits } = await getRealPanelBundle();

  return (
    <GalleryManager
      professionalId={professional.id}
      initialItems={gallery}
      limits={limits}
    />
  );
}
