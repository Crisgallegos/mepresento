"use client";

import {
  Camera,
  ExternalLink,
  ImagePlus,
  RotateCcw,
  Save,
  Trash2,
} from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import { SlugField } from "@/components/panel/SlugField";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { saveProfileAction } from "@/lib/actions/panel";
import { cn } from "@/lib/utils/cn";
import {
  type FieldErrors,
  type ProfileFieldKey,
  validateImageFile,
  validateProfileForm,
} from "@/lib/validation/panel";
import type {
  Category,
  Commune,
  DayScheduleMode,
  PlanLimits,
  ProfileFormValues,
  Region,
} from "@/types";

type Props = {
  initialValues: ProfileFormValues;
  initials: string;
  avatarColorClass: string;
  categories: Category[];
  regions: Region[];
  communes: Commune[];
  limits: PlanLimits;
  takenSlugs: string[];
};

const COVER_TONE_CLASSES: Record<ProfileFormValues["coverTone"], string> = {
  brand: "from-brand-900 via-brand-700 to-brand-600",
  ocean: "from-brand-950 via-sky-800 to-brand-600",
  slate: "from-slate-900 via-brand-950 to-slate-800",
};

const FIELD_ID_MAP: Record<ProfileFieldKey, string> = {
  fullName: "perfil-fullName",
  headline: "perfil-headline",
  categorySlug: "perfil-categorySlug",
  yearsExperience: "perfil-yearsExperience",
  regionSlug: "perfil-regionSlug",
  communeSlug: "perfil-communeSlug",
  bio: "perfil-bio",
  whatsappPhone: "perfil-whatsappPhone",
  email: "perfil-email",
  instagramUrl: "perfil-instagramUrl",
  facebookUrl: "perfil-facebookUrl",
  tiktokUrl: "perfil-tiktokUrl",
  linkedinUrl: "perfil-linkedinUrl",
  websiteUrl: "perfil-websiteUrl",
  schedule: "perfil-schedule-lunes",
  slug: "perfil-slug",
};

export function ProfileForm({
  initialValues,
  initials,
  avatarColorClass,
  categories,
  regions,
  communes,
  limits,
  takenSlugs,
}: Props) {
  const router = useRouter();
  const [savedValues, setSavedValues] = useState<ProfileFormValues>(initialValues);
  const [values, setValues] = useState<ProfileFormValues>(initialValues);
  const [errors, setErrors] = useState<FieldErrors<ProfileFieldKey>>({});
  const [avatarError, setAvatarError] = useState<string | null>(null);
  const [coverError, setCoverError] = useState<string | null>(null);
  const [pendingAvatarFile, setPendingAvatarFile] = useState<File | null>(null);
  const [pendingCoverFile, setPendingCoverFile] = useState<File | null>(null);
  const [removeAvatar, setRemoveAvatar] = useState(false);
  const [removeCover, setRemoveCover] = useState(false);
  const [saveFeedback, setSaveFeedback] = useState<{
    tone: "ok" | "error";
    text: string;
  } | null>(null);
  const [isSaving, startSaving] = useTransition();

  const objectUrlsRef = useRef<string[]>([]);

  // Libera todas las URLs locales creadas con URL.createObjectURL al desmontar
  useEffect(() => {
    const createdUrls = objectUrlsRef.current;
    return () => {
      for (const url of createdUrls) {
        URL.revokeObjectURL(url);
      }
    };
  }, []);

  const isDirty = useMemo(
    () =>
      JSON.stringify(values) !== JSON.stringify(savedValues) ||
      Boolean(pendingAvatarFile) ||
      Boolean(pendingCoverFile) ||
      removeAvatar ||
      removeCover,
    [values, savedValues, pendingAvatarFile, pendingCoverFile, removeAvatar, removeCover]
  );

  // Aviso nativo del navegador si intenta cerrar o recargar con cambios sin guardar
  useEffect(() => {
    if (!isDirty) return;
    function handleBeforeUnload(event: BeforeUnloadEvent) {
      event.preventDefault();
      event.returnValue = "";
    }
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [isDirty]);

  const selectedCategory = categories.find(
    (c) => c.slug === values.categorySlug
  );
  const availableSpecialties = selectedCategory?.specialties ?? [];
  const availableCommunes = communes.filter(
    (c) => c.regionSlug === values.regionSlug
  );

  function updateField<K extends keyof ProfileFormValues>(
    field: K,
    nextValue: ProfileFormValues[K]
  ) {
    setValues((prev) => ({ ...prev, [field]: nextValue }));
    setSaveFeedback(null);
    if (field === "avatarUrl" && nextValue === "") {
      setPendingAvatarFile(null);
      setRemoveAvatar(true);
    }
    if (field === "coverImageUrl" && nextValue === "") {
      setPendingCoverFile(null);
      setRemoveCover(true);
    }
    if (field in errors) {
      setErrors((prev) => {
        const copy = { ...prev };
        delete copy[field as ProfileFieldKey];
        return copy;
      });
    }
  }

  function handleCategoryChange(nextCategorySlug: string) {
    const nextCategory = categories.find((c) => c.slug === nextCategorySlug);
    const specialtyStillValid = nextCategory?.specialties?.some(
      (s) => s.slug === values.specialtySlug
    );
    setValues((prev) => ({
      ...prev,
      categorySlug: nextCategorySlug,
      specialtySlug: specialtyStillValid ? prev.specialtySlug : "",
    }));
    setSaveFeedback(null);
    setErrors((prev) => ({ ...prev, categorySlug: undefined }));
  }

  function handleRegionChange(nextRegionSlug: string) {
    const communeStillValid = communes.some(
      (c) => c.regionSlug === nextRegionSlug && c.slug === values.communeSlug
    );
    setValues((prev) => ({
      ...prev,
      regionSlug: nextRegionSlug,
      communeSlug: communeStillValid ? prev.communeSlug : "",
    }));
    setSaveFeedback(null);
    setErrors((prev) => ({
      ...prev,
      regionSlug: undefined,
      communeSlug: undefined,
    }));
  }

  function handleScheduleChange(
    dayIndex: number,
    patch: Partial<{
      mode: DayScheduleMode;
      openTime: string;
      closeTime: string;
    }>
  ) {
    setValues((prev) => ({
      ...prev,
      schedule: prev.schedule.map((item, idx) =>
        idx === dayIndex ? { ...item, ...patch } : item
      ),
    }));
    setSaveFeedback(null);
    setErrors((prev) => ({ ...prev, schedule: undefined }));
  }

  function handleLocalImagePick(
    event: React.ChangeEvent<HTMLInputElement>,
    target: "avatar" | "cover"
  ) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    const validationError = validateImageFile(file, limits);
    if (validationError) {
      if (target === "avatar") setAvatarError(validationError);
      else setCoverError(validationError);
      return;
    }

    const previewUrl = URL.createObjectURL(file);
    objectUrlsRef.current.push(previewUrl);

    if (target === "avatar") {
      setAvatarError(null);
      setPendingAvatarFile(file);
      setRemoveAvatar(false);
      updateField("avatarUrl", previewUrl);
    } else {
      setCoverError(null);
      setPendingCoverFile(file);
      setRemoveCover(false);
      updateField("coverImageUrl", previewUrl);
    }
  }

  function handleReset() {
    setValues(savedValues);
    setPendingAvatarFile(null);
    setPendingCoverFile(null);
    setRemoveAvatar(false);
    setRemoveCover(false);
    setErrors({});
    setAvatarError(null);
    setCoverError(null);
    setSaveFeedback(null);
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const nextErrors = validateProfileForm(values, limits);
    const normalizedSlug = values.slug.trim().toLowerCase();
    if (
      !nextErrors.slug &&
      normalizedSlug !== savedValues.slug.toLowerCase() &&
      takenSlugs.includes(normalizedSlug)
    ) {
      nextErrors.slug = "Esta dirección ya está en uso. Elige otra.";
    }

    setErrors(nextErrors);

    const firstErrorKey = Object.keys(nextErrors)[0] as
      | ProfileFieldKey
      | undefined;

    if (firstErrorKey) {
      setSaveFeedback(null);
      const element = document.getElementById(FIELD_ID_MAP[firstErrorKey]);
      if (element) {
        element.scrollIntoView({ behavior: "smooth", block: "center" });
        element.focus();
      }
      return;
    }

    setSaveFeedback(null);
    startSaving(async () => {
      const formData = new FormData();
      formData.set("payload", JSON.stringify(values));
      if (pendingAvatarFile) formData.set("avatarFile", pendingAvatarFile);
      if (pendingCoverFile) formData.set("coverFile", pendingCoverFile);
      if (removeAvatar) formData.set("removeAvatar", "true");
      if (removeCover) formData.set("removeCover", "true");

      const result = await saveProfileAction(formData);
      if (result.status === "error") {
        setSaveFeedback({ tone: "error", text: result.message });
        if (result.fieldErrors) {
          setErrors(result.fieldErrors as FieldErrors<ProfileFieldKey>);
        }
        return;
      }

      const nextSaved: ProfileFormValues = {
        ...values,
        slug: result.data?.slug ?? values.slug,
        avatarUrl: result.data?.avatarUrl ?? values.avatarUrl,
        coverImageUrl: result.data?.coverImageUrl ?? values.coverImageUrl,
      };
      setValues(nextSaved);
      setSavedValues(nextSaved);
      setPendingAvatarFile(null);
      setPendingCoverFile(null);
      setRemoveAvatar(false);
      setRemoveCover(false);
      setSaveFeedback({ tone: "ok", text: result.message });
      router.refresh();
    });
  }

  const maxMb = (limits.maxImageSizeBytes / (1024 * 1024)).toFixed(0);
  const acceptTypes = limits.allowedImageTypes.join(",");
  const errorCount = Object.keys(errors).length;

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      {/* Encabezado de pantalla */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-brand-950 sm:text-3xl">
            Tu perfil
          </h1>
          <p className="mt-1 text-base text-slate-600">
            Esta es la información que verán tus clientes al abrir tu enlace,
            escanear tu QR o acercar su teléfono a tu tarjeta NFC.
          </p>
        </div>

        <ButtonLink
          href={`/p/${initialValues.slug}`}
          variant="secondary"
          size="md"
          className="shrink-0 self-start sm:self-center"
        >
          <span>Ver cómo lo ve un cliente</span>
          <ExternalLink size={16} aria-hidden="true" />
        </ButtonLink>
      </div>

      {/* Estado de validación accesible */}
      <div aria-live="polite" className="space-y-3">
        {errorCount > 0 && (
          <div
            role="alert"
            className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-800"
          >
            Revisa {errorCount}{" "}
            {errorCount === 1
              ? "campo con error"
              : "campos con errores"}{" "}
            antes de continuar.
          </div>
        )}

        {saveFeedback && (
          <div
            role={saveFeedback.tone === "error" ? "alert" : "status"}
            className={cn(
              "rounded-2xl border px-4 py-3 text-sm font-medium",
              saveFeedback.tone === "error"
                ? "border-red-200 bg-red-50 text-red-800"
                : "border-emerald-200 bg-emerald-50 text-emerald-900"
            )}
          >
            {saveFeedback.text}
          </div>
        )}
      </div>

      {/* 1. Identidad */}
      <Card id="seccion-identidad" className="scroll-mt-24 p-5 sm:p-6">
        <h2 className="text-lg font-bold text-brand-950">1. Identidad</h2>
        <p className="mt-1 text-sm text-slate-600">
          Tu nombre, foto de perfil y portada son lo primero que verá tu cliente.
        </p>

        <div className="mt-5 space-y-6">
          {/* Foto de perfil */}
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-full ring-4 ring-brand-50">
              {values.avatarUrl ? (
                values.avatarUrl.startsWith("blob:") ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={values.avatarUrl}
                    alt="Vista previa de tu foto de perfil"
                    decoding="async"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <Image
                    src={values.avatarUrl}
                    alt="Tu foto de perfil actual"
                    width={80}
                    height={80}
                    sizes="80px"
                    className="h-full w-full object-cover"
                  />
                )
              ) : (
                <div
                  className={cn(
                    "flex h-full w-full items-center justify-center text-xl font-bold text-white",
                    avatarColorClass
                  )}
                >
                  {initials}
                </div>
              )}
            </div>

            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2.5">
                <label className="inline-flex min-h-11 cursor-pointer touch-manipulation items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-brand-950 transition-colors hover:bg-slate-50 motion-reduce:transition-none">
                  <Camera size={16} aria-hidden="true" />
                  <span>Cambiar foto</span>
                  <input
                    type="file"
                    accept={acceptTypes}
                    onChange={(event) => handleLocalImagePick(event, "avatar")}
                    className="sr-only"
                  />
                </label>

                {values.avatarUrl && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => updateField("avatarUrl", "")}
                  >
                    <Trash2 size={15} aria-hidden="true" />
                    <span>Quitar foto</span>
                  </Button>
                )}
              </div>
              <p className="text-sm text-slate-500">
                Formatos {limits.allowedImageExtensions.join(", ")} hasta{" "}
                {maxMb} MB. Se guardará al presionar Guardar cambios.
              </p>
              {avatarError && (
                <p role="alert" className="text-sm font-medium text-red-700">
                  {avatarError}
                </p>
              )}
            </div>
          </div>

          {/* Portada */}
          <div className="space-y-3">
            <span className="block text-sm font-semibold text-brand-950">
              Portada del perfil
            </span>
            <div className="relative h-28 w-full overflow-hidden rounded-2xl border border-slate-200">
              {values.coverImageUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={values.coverImageUrl}
                  alt="Vista previa de portada"
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover"
                />
              ) : (
                <div
                  className={cn(
                    "h-full w-full bg-gradient-to-br",
                    COVER_TONE_CLASSES[values.coverTone]
                  )}
                />
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {(["brand", "ocean", "slate"] as const).map((tone) => {
                const labels = {
                  brand: "Azul clásico",
                  ocean: "Azul océano",
                  slate: "Grafito sobrio",
                };
                const selected =
                  !values.coverImageUrl && values.coverTone === tone;
                return (
                  <button
                    key={tone}
                    type="button"
                    onClick={() => {
                      updateField("coverImageUrl", "");
                      updateField("coverTone", tone);
                    }}
                    className={cn(
                      "min-h-11 touch-manipulation rounded-xl border px-3.5 py-2 text-sm font-medium transition-colors motion-reduce:transition-none",
                      selected
                        ? "border-brand-600 bg-brand-50 text-brand-800"
                        : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                    )}
                  >
                    {labels[tone]}
                  </button>
                );
              })}

              <label className="inline-flex min-h-11 cursor-pointer touch-manipulation items-center gap-2 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-semibold text-brand-950 hover:bg-slate-50">
                <ImagePlus size={16} aria-hidden="true" />
                <span>Subir imagen de portada</span>
                <input
                  type="file"
                  accept={acceptTypes}
                  onChange={(event) => handleLocalImagePick(event, "cover")}
                  className="sr-only"
                />
              </label>
            </div>
            {coverError && (
              <p role="alert" className="text-sm font-medium text-red-700">
                {coverError}
              </p>
            )}
          </div>

          {/* Nombre profesional */}
          <Input
            id={FIELD_ID_MAP.fullName}
            name="fullName"
            label="Nombre profesional"
            autoComplete="name"
            required
            value={values.fullName}
            onChange={(event) => updateField("fullName", event.target.value)}
            error={errors.fullName}
            hint="Tal como quieres aparecer frente a tus clientes (por ejemplo: Carlos Méndez)."
          />
        </div>
      </Card>

      {/* 2. Profesión */}
      <Card id="seccion-profesion" className="scroll-mt-24 p-5 sm:p-6">
        <h2 className="text-lg font-bold text-brand-950">2. Profesión</h2>
        <p className="mt-1 text-sm text-slate-600">
          Escribe tu profesión u oficio exacto y elige el rubro que mejor te represente en el directorio.
        </p>

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <Input
              id={FIELD_ID_MAP.headline}
              name="headline"
              label="Tu profesión u oficio"
              maxLength={140}
              value={values.headline}
              onChange={(event) => updateField("headline", event.target.value)}
              error={errors.headline}
              placeholder="Ej. Kinesiólogo a domicilio, Electricista SEC, Barbero profesional…"
              hint="Aparece destacada en tu perfil público y ayuda a que tus clientes te encuentren en el buscador."
            />
          </div>

          <div>
            <label
              htmlFor={FIELD_ID_MAP.categorySlug}
              className="mb-1.5 block text-sm font-semibold text-brand-950"
            >
              Rubro o categoría
            </label>
            <select
              id={FIELD_ID_MAP.categorySlug}
              name="categorySlug"
              value={values.categorySlug}
              onChange={(event) => handleCategoryChange(event.target.value)}
              aria-invalid={Boolean(errors.categorySlug)}
              className={cn(
                "min-h-11 w-full rounded-xl border bg-white px-3.5 py-2.5 text-base text-brand-950",
                errors.categorySlug ? "border-red-400" : "border-slate-300"
              )}
            >
              <option value="">Selecciona un rubro</option>
              {categories.map((category) => (
                <option key={category.id} value={category.slug}>
                  {category.name}
                </option>
              ))}
            </select>
            {errors.categorySlug && (
              <p role="alert" className="mt-1.5 text-sm font-medium text-red-700">
                {errors.categorySlug}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="perfil-specialtySlug"
              className="mb-1.5 block text-sm font-semibold text-brand-950"
            >
              Especialidad (opcional)
            </label>
            <select
              id="perfil-specialtySlug"
              name="specialtySlug"
              value={values.specialtySlug}
              onChange={(event) =>
                updateField("specialtySlug", event.target.value)
              }
              disabled={availableSpecialties.length === 0}
              className="min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-base text-brand-950 disabled:bg-slate-100 disabled:text-slate-500"
            >
              <option value="">
                {availableSpecialties.length === 0
                  ? "Primero elige un rubro"
                  : "Sin especialidad específica"}
              </option>
              {availableSpecialties.map((specialty) => (
                <option key={specialty.id} value={specialty.slug}>
                  {specialty.name}
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-2 sm:max-w-xs">
            <Input
              id={FIELD_ID_MAP.yearsExperience}
              name="yearsExperience"
              label="Años de experiencia (opcional)"
              type="text"
              inputMode="numeric"
              value={values.yearsExperience}
              onChange={(event) =>
                updateField(
                  "yearsExperience",
                  event.target.value.replace(/\D/g, "")
                )
              }
              error={errors.yearsExperience}
              placeholder="Ej. 8"
            />
          </div>
        </div>
      </Card>

      {/* 3. Ubicación */}
      <Card id="seccion-ubicacion" className="scroll-mt-24 p-5 sm:p-6">
        <h2 className="text-lg font-bold text-brand-950">3. Ubicación</h2>
        <p className="mt-1 text-sm text-slate-600">
          Indica la región y comuna principal donde atiendes.
        </p>

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor={FIELD_ID_MAP.regionSlug}
              className="mb-1.5 block text-sm font-semibold text-brand-950"
            >
              Región
            </label>
            <select
              id={FIELD_ID_MAP.regionSlug}
              name="regionSlug"
              value={values.regionSlug}
              onChange={(event) => handleRegionChange(event.target.value)}
              aria-invalid={Boolean(errors.regionSlug)}
              className={cn(
                "min-h-11 w-full rounded-xl border bg-white px-3.5 py-2.5 text-base text-brand-950",
                errors.regionSlug ? "border-red-400" : "border-slate-300"
              )}
            >
              <option value="">Selecciona una región</option>
              {regions.map((region) => (
                <option key={region.id} value={region.slug}>
                  {region.name}
                </option>
              ))}
            </select>
            {errors.regionSlug && (
              <p role="alert" className="mt-1.5 text-sm font-medium text-red-700">
                {errors.regionSlug}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor={FIELD_ID_MAP.communeSlug}
              className="mb-1.5 block text-sm font-semibold text-brand-950"
            >
              Comuna
            </label>
            <select
              id={FIELD_ID_MAP.communeSlug}
              name="communeSlug"
              value={values.communeSlug}
              onChange={(event) => updateField("communeSlug", event.target.value)}
              disabled={availableCommunes.length === 0}
              aria-invalid={Boolean(errors.communeSlug)}
              className={cn(
                "min-h-11 w-full rounded-xl border bg-white px-3.5 py-2.5 text-base text-brand-950 disabled:bg-slate-100 disabled:text-slate-500",
                errors.communeSlug ? "border-red-400" : "border-slate-300"
              )}
            >
              <option value="">
                {availableCommunes.length === 0
                  ? "Primero elige una región"
                  : "Selecciona una comuna"}
              </option>
              {availableCommunes.map((commune) => (
                <option key={commune.id} value={commune.slug}>
                  {commune.name}
                </option>
              ))}
            </select>
            {errors.communeSlug && (
              <p role="alert" className="mt-1.5 text-sm font-medium text-red-700">
                {errors.communeSlug}
              </p>
            )}
          </div>
        </div>
      </Card>

      {/* 4. Presentación */}
      <Card id="seccion-presentacion" className="scroll-mt-24 p-5 sm:p-6">
        <h2 className="text-lg font-bold text-brand-950">4. Presentación</h2>
        <p className="mt-1 text-sm text-slate-600">
          Explica con tus palabras qué trabajos haces, en qué zonas atiendes y
          cómo trabajas.
        </p>

        <div className="mt-4">
          <div className="mb-1.5 flex items-center justify-between gap-2">
            <label
              htmlFor={FIELD_ID_MAP.bio}
              className="text-sm font-semibold text-brand-950"
            >
              Sobre tu trabajo
            </label>
            <span
              className={cn(
                "text-sm tabular-nums",
                values.bio.length > limits.maxBioLength
                  ? "font-semibold text-red-700"
                  : "text-slate-500"
              )}
            >
              {values.bio.length} / {limits.maxBioLength}
            </span>
          </div>
          <textarea
            id={FIELD_ID_MAP.bio}
            name="bio"
            rows={5}
            maxLength={limits.maxBioLength + 50}
            value={values.bio}
            onChange={(event) => updateField("bio", event.target.value)}
            aria-invalid={Boolean(errors.bio)}
            placeholder="Ej. Realizo instalaciones y reparaciones eléctricas domiciliarias en Ñuñoa, Providencia y comunas cercanas…"
            className={cn(
              "w-full rounded-xl border bg-white px-3.5 py-2.5 text-base leading-relaxed text-brand-950 placeholder:text-slate-400",
              errors.bio ? "border-red-400" : "border-slate-300"
            )}
          />
          {errors.bio && (
            <p role="alert" className="mt-1.5 text-sm font-medium text-red-700">
              {errors.bio}
            </p>
          )}
        </div>
      </Card>

      {/* 5. Contacto */}
      <Card id="seccion-contacto" className="scroll-mt-24 p-5 sm:p-6">
        <h2 className="text-lg font-bold text-brand-950">5. Contacto</h2>
        <p className="mt-1 text-sm text-slate-600">
          Los clientes usarán estos medios para escribirte directamente.
        </p>

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            id={FIELD_ID_MAP.whatsappPhone}
            name="whatsappPhone"
            label="WhatsApp"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            required
            value={values.whatsappPhone}
            onChange={(event) =>
              updateField("whatsappPhone", event.target.value)
            }
            error={errors.whatsappPhone}
            hint="Formato chileno: +56 9 1234 5678"
            placeholder="+56 9 1234 5678"
          />

          <Input
            id={FIELD_ID_MAP.email}
            name="email"
            label="Correo de contacto (opcional)"
            type="email"
            inputMode="email"
            autoComplete="email"
            value={values.email}
            onChange={(event) => updateField("email", event.target.value)}
            error={errors.email}
            placeholder="nombre@ejemplo.cl"
          />
        </div>
      </Card>

      {/* 6. Redes sociales */}
      <Card id="seccion-redes" className="scroll-mt-24 p-5 sm:p-6">
        <h2 className="text-lg font-bold text-brand-950">
          6. Redes sociales (opcional)
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Agrega los enlaces completos si quieres mostrar tus redes o sitio web.
        </p>

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            id={FIELD_ID_MAP.instagramUrl}
            name="instagramUrl"
            label="Instagram"
            type="url"
            inputMode="url"
            autoComplete="url"
            value={values.instagramUrl}
            onChange={(event) =>
              updateField("instagramUrl", event.target.value)
            }
            error={errors.instagramUrl}
            placeholder="https://instagram.com/tuusuario"
          />
          <Input
            id={FIELD_ID_MAP.facebookUrl}
            name="facebookUrl"
            label="Facebook"
            type="url"
            inputMode="url"
            autoComplete="url"
            value={values.facebookUrl}
            onChange={(event) => updateField("facebookUrl", event.target.value)}
            error={errors.facebookUrl}
            placeholder="https://facebook.com/tupagina"
          />
          <Input
            id={FIELD_ID_MAP.tiktokUrl}
            name="tiktokUrl"
            label="TikTok"
            type="url"
            inputMode="url"
            autoComplete="url"
            value={values.tiktokUrl}
            onChange={(event) => updateField("tiktokUrl", event.target.value)}
            error={errors.tiktokUrl}
            placeholder="https://tiktok.com/@tuusuario"
          />
          <Input
            id={FIELD_ID_MAP.linkedinUrl}
            name="linkedinUrl"
            label="LinkedIn"
            type="url"
            inputMode="url"
            autoComplete="url"
            value={values.linkedinUrl}
            onChange={(event) => updateField("linkedinUrl", event.target.value)}
            error={errors.linkedinUrl}
            placeholder="https://linkedin.com/in/tuperfil"
          />
          <div className="sm:col-span-2">
            <Input
              id={FIELD_ID_MAP.websiteUrl}
              name="websiteUrl"
              label="Sitio web"
              type="url"
              inputMode="url"
              autoComplete="url"
              value={values.websiteUrl}
              onChange={(event) =>
                updateField("websiteUrl", event.target.value)
              }
              error={errors.websiteUrl}
              placeholder="https://tusitio.cl"
            />
          </div>
        </div>
      </Card>

      {/* 7. Horarios de atención */}
      <Card id="seccion-horarios" className="scroll-mt-24 p-5 sm:p-6">
        <h2 className="text-lg font-bold text-brand-950">
          7. Horarios de atención (opcional)
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Define en qué horarios sueles responder o atender. Puedes marcar días
          cerrados o dejarlos sin horario definido.
        </p>

        {errors.schedule && (
          <p role="alert" className="mt-3 text-sm font-medium text-red-700">
            {errors.schedule}
          </p>
        )}

        <ul className="mt-5 divide-y divide-slate-100">
          {values.schedule.map((item, index) => (
            <li
              key={item.day}
              className="flex flex-col gap-3 py-3.5 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
            >
              <span className="w-28 shrink-0 text-sm font-semibold text-brand-950">
                {item.label}
              </span>

              <div className="flex flex-1 flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-end">
                <select
                  id={`perfil-schedule-${item.day}`}
                  aria-label={`Estado del horario para ${item.label}`}
                  value={item.mode}
                  onChange={(event) =>
                    handleScheduleChange(index, {
                      mode: event.target.value as DayScheduleMode,
                    })
                  }
                  className="min-h-11 rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-brand-950"
                >
                  <option value="open">Con horario</option>
                  <option value="closed">Cerrado</option>
                  <option value="unspecified">Sin horario definido</option>
                </select>

                {item.mode === "open" && (
                  <div className="flex items-center gap-2">
                    <input
                      type="time"
                      aria-label={`Hora de inicio para ${item.label}`}
                      value={item.openTime}
                      onChange={(event) =>
                        handleScheduleChange(index, {
                          openTime: event.target.value,
                        })
                      }
                      className="min-h-11 rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm tabular-nums text-brand-950"
                    />
                    <span className="text-sm text-slate-500">a</span>
                    <input
                      type="time"
                      aria-label={`Hora de cierre para ${item.label}`}
                      value={item.closeTime}
                      onChange={(event) =>
                        handleScheduleChange(index, {
                          closeTime: event.target.value,
                        })
                      }
                      className="min-h-11 rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm tabular-nums text-brand-950"
                    />
                  </div>
                )}
              </div>
            </li>
          ))}
        </ul>
      </Card>

      {/* 8. URL pública */}
      <Card id="seccion-url" className="scroll-mt-24 p-5 sm:p-6">
        <h2 className="text-lg font-bold text-brand-950">8. URL pública</h2>
        <p className="mt-1 text-sm text-slate-600">
          Elige una dirección corta y fácil de recordar para compartir tu perfil.
        </p>

        <div className="mt-5">
          <SlugField
            id={FIELD_ID_MAP.slug}
            value={values.slug}
            initialSlug={initialValues.slug}
            sourceName={values.fullName}
            takenSlugs={takenSlugs}
            error={errors.slug}
            onChange={(nextSlug) => updateField("slug", nextSlug)}
          />
        </div>
      </Card>

      {/* Botón principal de guardado */}
      <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
        {isDirty && (
          <Button type="button" variant="ghost" size="md" onClick={handleReset}>
            <RotateCcw size={16} aria-hidden="true" />
            <span>Descartar cambios</span>
          </Button>
        )}
        <Button type="submit" variant="primary" size="lg" disabled={isSaving}>
          <Save size={18} aria-hidden="true" />
          <span>{isSaving ? "Guardando…" : "Guardar cambios"}</span>
        </Button>
      </div>

      {/* Barra fija cuando hay cambios sin guardar */}
      {isDirty && (
        <div
          role="region"
          aria-label="Cambios pendientes"
          className="fixed inset-x-4 bottom-20 z-20 mx-auto flex max-w-2xl items-center justify-between gap-3 rounded-2xl border border-brand-200 bg-brand-950 px-4 py-3 text-white shadow-xl lg:bottom-6 lg:left-64"
        >
          <p className="text-sm font-medium">Tienes cambios sin guardar</p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleReset}
              disabled={isSaving}
              className="min-h-11 touch-manipulation rounded-xl px-3.5 py-2 text-sm font-medium text-slate-200 hover:bg-white/10 disabled:opacity-50"
            >
              Descartar
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="min-h-11 touch-manipulation rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-500 disabled:opacity-50"
            >
              {isSaving ? "Guardando…" : "Guardar"}
            </button>
          </div>
        </div>
      )}
    </form>
  );
}

