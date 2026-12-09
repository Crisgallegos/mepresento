"use client";

import {
  ArrowLeft,
  ArrowRight,
  Images,
  Pencil,
  Trash2,
  Wrench,
} from "lucide-react";
import { useEffect, useRef, useState, useTransition } from "react";
import { ConfirmDialog } from "@/components/panel/ConfirmDialog";
import {
  ImageUploader,
  type SelectedLocalImage,
} from "@/components/panel/ImageUploader";
import { Badge } from "@/components/ui/Badge";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import {
  deleteGalleryItemAction,
  reorderGalleryAction,
  updateGalleryItemAction,
  uploadGalleryItemAction,
} from "@/lib/actions/panel";
import {
  type FieldErrors,
  type GalleryFieldKey,
  validateGalleryItemForm,
} from "@/lib/validation/panel";
import type { PanelGalleryItem, PlanLimits } from "@/types";

type Props = {
  professionalId: string;
  initialItems: PanelGalleryItem[];
  limits: PlanLimits;
};

export function GalleryManager({
  professionalId,
  initialItems,
  limits,
}: Props) {
  const [items, setItems] = useState<PanelGalleryItem[]>(initialItems);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editErrors, setEditErrors] = useState<FieldErrors<GalleryFieldKey>>({});
  const [pendingDelete, setPendingDelete] = useState<PanelGalleryItem | null>(
    null
  );
  const [feedback, setFeedback] = useState<{
    tone: "ok" | "error";
    text: string;
  } | null>(null);
  const [statusMessage, setStatusMessage] = useState("");
  const [isPending, startTransition] = useTransition();

  const createdBlobUrlsRef = useRef<string[]>([]);

  useEffect(() => {
    const urls = createdBlobUrlsRef.current;
    return () => {
      for (const url of urls) {
        URL.revokeObjectURL(url);
      }
    };
  }, []);

  const hasProfile = Boolean(professionalId);
  const remainingSlots = Math.max(0, limits.maxGalleryImages - items.length);
  const atLimit = remainingSlots === 0;

  function handleFilesAccepted(selected: SelectedLocalImage[]) {
    setFeedback(null);
    startTransition(async () => {
      const uploaded: PanelGalleryItem[] = [];
      let lastError: string | null = null;

      for (const entry of selected) {
        URL.revokeObjectURL(entry.previewUrl);
        const formData = new FormData();
        formData.set("file", entry.file);
        formData.set("title", entry.defaultTitle);
        const res = await uploadGalleryItemAction(formData);
        if (res.status === "ok" && res.data) {
          uploaded.push(res.data);
        } else {
          lastError = res.message;
        }
      }

      if (uploaded.length > 0) {
        setItems((prev) => [...prev, ...uploaded]);
      }

      if (lastError) {
        setFeedback({ tone: "error", text: lastError });
      } else if (uploaded.length > 0) {
        const msg =
          uploaded.length === 1
            ? "Fotografía guardada en tu galería."
            : `${uploaded.length} fotografías guardadas en tu galería.`;
        setFeedback({ tone: "ok", text: msg });
        setStatusMessage(msg);
      }
    });
  }

  function startEdit(item: PanelGalleryItem) {
    setEditingId(item.id);
    setEditTitle(item.title);
    setEditDescription(item.description);
    setEditErrors({});
  }

  function handleSaveEdit(event: React.FormEvent<HTMLFormElement>, id: string) {
    event.preventDefault();
    const validationErrors = validateGalleryItemForm({
      title: editTitle,
      description: editDescription,
    });
    setEditErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    setFeedback(null);
    startTransition(async () => {
      const res = await updateGalleryItemAction(id, {
        title: editTitle,
        description: editDescription,
      });
      if (res.status === "error" || !res.data) {
        setFeedback({ tone: "error", text: res.message });
        return;
      }
      setItems((prev) =>
        prev.map((item) => (item.id === id ? res.data! : item))
      );
      setEditingId(null);
      setFeedback({ tone: "ok", text: res.message });
      setStatusMessage(res.message);
    });
  }

  function handleConfirmDelete() {
    if (!pendingDelete) return;
    const idToDelete = pendingDelete.id;
    setFeedback(null);
    startTransition(async () => {
      const res = await deleteGalleryItemAction(idToDelete);
      if (res.status === "error") {
        setFeedback({ tone: "error", text: res.message });
        setPendingDelete(null);
        return;
      }
      setItems((prev) => prev.filter((item) => item.id !== idToDelete));
      setPendingDelete(null);
      setFeedback({ tone: "ok", text: res.message });
      setStatusMessage(res.message);
    });
  }

  function handleMove(index: number, direction: -1 | 1) {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= items.length) return;
    const next = [...items];
    const [moved] = next.splice(index, 1);
    next.splice(targetIndex, 0, moved);
    setItems(next);
    setStatusMessage("Orden de fotografías actualizado.");
    startTransition(async () => {
      const res = await reorderGalleryAction(next.map((item) => item.id));
      if (res.status === "error") {
        setFeedback({ tone: "error", text: res.message });
      }
    });
  }

  return (
    <div className="space-y-6">
      {/* Encabezado */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-brand-950 sm:text-3xl">
            Tus trabajos
          </h1>
          <p className="mt-1 text-base text-slate-600">
            Muestra fotografías reales de trabajos terminados. Los clientes
            confían más cuando pueden ver tu oficio.
          </p>
        </div>

        <span className="self-start rounded-full bg-brand-50 px-3 py-1.5 text-sm font-semibold tabular-nums text-brand-800 sm:self-center">
          {items.length} de {limits.maxGalleryImages} fotografías
        </span>
      </div>

      {/* Aviso de límite del plan */}
      {atLimit && (
        <div
          role="note"
          className="rounded-2xl border border-brand-200 bg-brand-50/80 px-4 py-3.5 text-sm text-brand-950"
        >
          <p className="font-semibold">
            Alcanzaste el límite de {limits.maxGalleryImages} fotografías de tu{" "}
            {limits.planName}.
          </p>
          <p className="mt-0.5 text-brand-900">
            Más espacio para tu galería estará disponible en un plan superior.
            Puedes editar, reordenar o eliminar alguna foto actual para subir
            otra.
          </p>
        </div>
      )}

      {!hasProfile && (
        <Card className="border-amber-200 bg-amber-50/70 p-4 text-sm text-amber-950">
          <p className="font-semibold">Primero crea tu perfil profesional</p>
          <p className="mt-1">
            Completa tus datos básicos en <strong>Tu perfil</strong> para activar tu periodo de prueba gratuita de 90 días y subir fotos de tus trabajos.
          </p>
          <div className="mt-3">
            <ButtonLink href="/panel/perfil" variant="primary" size="sm">
              Completar mi perfil
            </ButtonLink>
          </div>
        </Card>
      )}

      {/* Subida a Supabase Storage */}
      {hasProfile && (
        <ImageUploader
          limits={limits}
          remainingSlots={remainingSlots}
          disabled={atLimit || isPending}
          onFilesAccepted={handleFilesAccepted}
        />
      )}

      {feedback && (
        <div
          role={feedback.tone === "error" ? "alert" : "status"}
          className={
            feedback.tone === "error"
              ? "rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-800"
              : "rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-900"
          }
        >
          {feedback.text}
        </div>
      )}

      <p className="sr-only" role="status" aria-live="polite">
        {statusMessage}
      </p>

      {/* Estado vacío o cuadrícula */}
      {items.length === 0 ? (
        <Card className="p-8 text-center">
          <span className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-700">
            <Images size={22} aria-hidden="true" />
          </span>
          <h2 className="mt-4 text-lg font-bold text-brand-950">
            Aún no tienes fotografías en tu galería
          </h2>
          <p className="mx-auto mt-1 max-w-md text-sm text-slate-600">
            Selecciona una o más fotos desde tu teléfono o computador usando el
            recuadro superior para mostrar cómo quedan tus trabajos.
          </p>
        </Card>
      ) : (
        <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item, index) => {
            const isEditing = editingId === item.id;
            const altText =
              item.altText || item.title || "Fotografía de trabajo realizado";

            return (
              <li key={item.id}>
                <Card className="flex h-full flex-col overflow-hidden">
                  {/* Imagen o placeholder de ejemplo */}
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100">
                    {item.previewUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={item.previewUrl}
                        alt={altText}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div
                        role="img"
                        aria-label={altText}
                        className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-brand-900 via-brand-800 to-brand-950 p-4 text-center text-brand-100"
                      >
                        <Wrench size={28} aria-hidden="true" />
                        <span className="text-xs font-medium text-brand-200">
                          Fotografía ilustrativa de ejemplo
                        </span>
                      </div>
                    )}

                    <div className="absolute left-3 top-3 flex items-center gap-1.5">
                      <span className="rounded-full bg-brand-950/80 px-2.5 py-0.5 text-xs font-semibold tabular-nums text-white">
                        #{index + 1}
                      </span>
                      {item.isExample && <Badge tone="neutral">Ejemplo</Badge>}
                    </div>
                  </div>

                  {/* Contenido y controles */}
                  <div className="flex flex-1 flex-col justify-between p-4">
                    {isEditing ? (
                      <form
                        onSubmit={(event) => handleSaveEdit(event, item.id)}
                        className="space-y-3"
                      >
                        <Input
                          id={`gal-title-${item.id}`}
                          label="Título (opcional)"
                          value={editTitle}
                          onChange={(event) => setEditTitle(event.target.value)}
                          error={editErrors.title}
                          placeholder="Ej. Cambio de tablero eléctrico"
                        />
                        <div>
                          <label
                            htmlFor={`gal-desc-${item.id}`}
                            className="mb-1 block text-sm font-semibold text-brand-950"
                          >
                            Descripción (opcional)
                          </label>
                          <textarea
                            id={`gal-desc-${item.id}`}
                            rows={2}
                            value={editDescription}
                            onChange={(event) =>
                              setEditDescription(event.target.value)
                            }
                            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-brand-950"
                            placeholder="Breve detalle del trabajo…"
                          />
                          {editErrors.description && (
                            <p
                              role="alert"
                              className="mt-1 text-sm font-medium text-red-700"
                            >
                              {editErrors.description}
                            </p>
                          )}
                        </div>
                        <div className="flex justify-end gap-2">
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => setEditingId(null)}
                          >
                            Cancelar
                          </Button>
                          <Button type="submit" variant="primary" size="sm">
                            Guardar
                          </Button>
                        </div>
                      </form>
                    ) : (
                      <>
                        <div className="space-y-1">
                          <h2 className="text-base font-bold text-brand-950">
                            {item.title || "Sin título"}
                          </h2>
                          {item.description && (
                            <p className="text-sm leading-relaxed text-slate-600">
                              {item.description}
                            </p>
                          )}
                        </div>

                        <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => handleMove(index, -1)}
                              disabled={index === 0}
                              aria-label={`Mover antes: ${altText}`}
                              className="inline-flex h-11 w-11 touch-manipulation items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                            >
                              <ArrowLeft size={16} aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleMove(index, 1)}
                              disabled={index === items.length - 1}
                              aria-label={`Mover después: ${altText}`}
                              className="inline-flex h-11 w-11 touch-manipulation items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                            >
                              <ArrowRight size={16} aria-hidden="true" />
                            </button>
                          </div>

                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => startEdit(item)}
                              aria-label={`Editar datos de ${altText}`}
                              className="inline-flex h-11 w-11 touch-manipulation items-center justify-center rounded-xl border border-slate-200 bg-white text-brand-950 hover:bg-slate-50"
                            >
                              <Pencil size={16} aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setPendingDelete(item)}
                              aria-label={`Eliminar ${altText}`}
                              className="inline-flex h-11 w-11 touch-manipulation items-center justify-center rounded-xl border border-red-200 bg-white text-red-700 hover:bg-red-50"
                            >
                              <Trash2 size={16} aria-hidden="true" />
                            </button>
                          </div>
                        </div>
                      </>
                    )}
                  </div>
                </Card>
              </li>
            );
          })}
        </ul>
      )}

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="¿Eliminar esta fotografía?"
        description={
          pendingDelete
            ? `Se quitará "${
                pendingDelete.title || "esta fotografía"
              }" de tu galería de trabajos.`
            : ""
        }
        confirmLabel="Sí, eliminar"
        onConfirm={handleConfirmDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  );
}

