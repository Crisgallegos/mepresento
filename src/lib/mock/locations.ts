import type { Category, Commune, Region, Specialty } from "@/types";

export const MOCK_REGIONS: Region[] = [
  {
    id: "reg-biobio",
    slug: "biobio",
    name: "Región del Biobío",
    shortName: "Biobío",
  },
  {
    id: "reg-nuble",
    slug: "nuble",
    name: "Región de Ñuble",
    shortName: "Ñuble",
  },
  {
    id: "reg-araucania",
    slug: "araucania",
    name: "Región de La Araucanía",
    shortName: "La Araucanía",
  },
  {
    id: "reg-metropolitana",
    slug: "metropolitana",
    name: "Región Metropolitana",
    shortName: "Metropolitana",
  },
];

export const MOCK_COMMUNES: Record<string, Commune> = {
  losAngeles: {
    id: "com-los-angeles",
    slug: "los-angeles",
    name: "Los Ángeles",
    regionSlug: "biobio",
    region: "Región del Biobío",
  },
  concepcion: {
    id: "com-concepcion",
    slug: "concepcion",
    name: "Concepción",
    regionSlug: "biobio",
    region: "Región del Biobío",
  },
  talcahuano: {
    id: "com-talcahuano",
    slug: "talcahuano",
    name: "Talcahuano",
    regionSlug: "biobio",
    region: "Región del Biobío",
  },
  mulchen: {
    id: "com-mulchen",
    slug: "mulchen",
    name: "Mulchén",
    regionSlug: "biobio",
    region: "Región del Biobío",
  },
  nacimiento: {
    id: "com-nacimiento",
    slug: "nacimiento",
    name: "Nacimiento",
    regionSlug: "biobio",
    region: "Región del Biobío",
  },
  chillan: {
    id: "com-chillan",
    slug: "chillan",
    name: "Chillán",
    regionSlug: "nuble",
    region: "Región de Ñuble",
  },
  sanCarlos: {
    id: "com-san-carlos",
    slug: "san-carlos",
    name: "San Carlos",
    regionSlug: "nuble",
    region: "Región de Ñuble",
  },
  temuco: {
    id: "com-temuco",
    slug: "temuco",
    name: "Temuco",
    regionSlug: "araucania",
    region: "Región de La Araucanía",
  },
  angol: {
    id: "com-angol",
    slug: "angol",
    name: "Angol",
    regionSlug: "araucania",
    region: "Región de La Araucanía",
  },
  providencia: {
    id: "com-providencia",
    slug: "providencia",
    name: "Providencia",
    regionSlug: "metropolitana",
    region: "Región Metropolitana",
  },
  maipu: {
    id: "com-maipu",
    slug: "maipu",
    name: "Maipú",
    regionSlug: "metropolitana",
    region: "Región Metropolitana",
  },
};

export const MOCK_SPECIALTIES: Record<string, Specialty> = {
  tableros: {
    id: "spec-tableros",
    slug: "tableros-electricos",
    categorySlug: "electricista",
    name: "Tableros eléctricos",
  },
  iluminacion: {
    id: "spec-iluminacion",
    slug: "iluminacion",
    categorySlug: "electricista",
    name: "Iluminación interior y exterior",
  },
  fallasElectricas: {
    id: "spec-fallas-electricas",
    slug: "fallas-domiciliarias",
    categorySlug: "electricista",
    name: "Fallas domiciliarias",
  },
  filtraciones: {
    id: "spec-filtraciones",
    slug: "filtraciones",
    categorySlug: "gasfiter",
    name: "Detección y reparación de filtraciones",
  },
  calefont: {
    id: "spec-calefont",
    slug: "calefont",
    categorySlug: "gasfiter",
    name: "Mantención de calefont",
  },
  griferia: {
    id: "spec-griferia",
    slug: "griferia-y-artefactos",
    categorySlug: "gasfiter",
    name: "Grifería y artefactos",
  },
  identidadVisual: {
    id: "spec-identidad",
    slug: "identidad-visual",
    categorySlug: "disenador-grafico",
    name: "Identidad visual y logotipos",
  },
  redesSociales: {
    id: "spec-redes",
    slug: "piezas-redes-sociales",
    categorySlug: "disenador-grafico",
    name: "Piezas para redes sociales",
  },
  catalogos: {
    id: "spec-catalogos",
    slug: "catalogos-y-papeleria",
    categorySlug: "disenador-grafico",
    name: "Catálogos y papelería",
  },
  mueblesMedida: {
    id: "spec-muebles",
    slug: "muebles-a-medida",
    categorySlug: "carpintero-mueblista",
    name: "Muebles a medida",
  },
  reparacionPuertas: {
    id: "spec-puertas",
    slug: "puertas-y-cajoneras",
    categorySlug: "carpintero-mueblista",
    name: "Puertas y cajoneras",
  },
  climatizacion: {
    id: "spec-climatizacion",
    slug: "aire-acondicionado",
    categorySlug: "tecnico-climatizacion",
    name: "Aire acondicionado split",
  },
  mantencionClima: {
    id: "spec-mantencion-clima",
    slug: "mantencion-preventiva",
    categorySlug: "tecnico-climatizacion",
    name: "Mantención y limpieza de equipos",
  },
  pinturaInterior: {
    id: "spec-pintura-interior",
    slug: "pintura-interior-exterior",
    categorySlug: "maestro-pintor",
    name: "Pintura interior y exterior",
  },
  empaste: {
    id: "spec-empaste",
    slug: "empaste-y-terminaciones",
    categorySlug: "maestro-pintor",
    name: "Empaste y terminaciones",
  },
};

function specsFor(categorySlug: string): Specialty[] {
  return Object.values(MOCK_SPECIALTIES).filter(
    (s) => s.categorySlug === categorySlug
  );
}

export const MOCK_CATEGORIES: Record<
  | "electricista"
  | "gasfiter"
  | "disenador"
  | "carpintero"
  | "climatizacion"
  | "pintor",
  Category
> = {
  electricista: {
    id: "cat-electricista",
    slug: "electricista",
    name: "Electricista",
    pluralName: "Electricistas",
    description:
      "Instalaciones eléctricas domiciliarias, tableros, iluminación y revisión de fallas.",
    specialties: specsFor("electricista"),
  },
  gasfiter: {
    id: "cat-gasfiter",
    slug: "gasfiter",
    name: "Gasfíter",
    pluralName: "Gasfíteres",
    description:
      "Reparación de filtraciones, cambio de grifería, artefactos sanitarios y mantención de calefont.",
    specialties: specsFor("gasfiter"),
  },
  disenador: {
    id: "cat-disenador",
    slug: "disenador-grafico",
    name: "Diseñador gráfico",
    pluralName: "Diseñadores gráficos",
    description:
      "Identidad visual, piezas para redes sociales, catálogos digitales y papelería comercial.",
    specialties: specsFor("disenador-grafico"),
  },
  carpintero: {
    id: "cat-carpintero",
    slug: "carpintero-mueblista",
    name: "Carpintero y mueblista",
    pluralName: "Carpinteros y mueblistas",
    description:
      "Fabricación de muebles a medida, clósets, repisas y reparación de puertas o cajoneras.",
    specialties: specsFor("carpintero-mueblista"),
  },
  climatizacion: {
    id: "cat-climatizacion",
    slug: "tecnico-climatizacion",
    name: "Técnico en climatización",
    pluralName: "Técnicos en climatización",
    description:
      "Instalación y mantención de equipos de aire acondicionado para hogares y oficinas.",
    specialties: specsFor("tecnico-climatizacion"),
  },
  pintor: {
    id: "cat-pintor",
    slug: "maestro-pintor",
    name: "Maestro pintor",
    pluralName: "Maestros pintores",
    description:
      "Pintura de interiores, fachadas, empaste de muros y reparación de superficies.",
    specialties: specsFor("maestro-pintor"),
  },
};

export const MOCK_CATEGORIES_LIST: Category[] = Object.values(MOCK_CATEGORIES);
export const MOCK_COMMUNES_LIST: Commune[] = Object.values(MOCK_COMMUNES);

