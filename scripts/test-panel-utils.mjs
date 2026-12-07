import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  normalizeSlug,
  resolveUniqueSlug,
  validateSlug,
} from "../src/lib/utils/slug.ts";
import { calculateProfileCompleteness } from "../src/lib/utils/completeness.ts";

describe("normalizeSlug", () => {
  it("normaliza tildes, ñ y espacios a minúsculas con guiones", () => {
    assert.equal(normalizeSlug("Juan Pérez"), "juan-perez");
    assert.equal(normalizeSlug("María José Ñancupil!"), "maria-jose-nancupil");
    assert.equal(normalizeSlug("  Carlos   Méndez  "), "carlos-mendez");
  });

  it("limita a 50 caracteres sin dejar guion final", () => {
    const longName = "a".repeat(49) + " bbbbb";
    const result = normalizeSlug(longName);
    assert.ok(result.length <= 50);
    assert.ok(!result.endsWith("-"));
  });
});

describe("validateSlug", () => {
  it("acepta slugs válidos", () => {
    assert.equal(validateSlug("juan-perez").valid, true);
    assert.equal(validateSlug("carlos-mendez-2").valid, true);
  });

  it("rechaza palabras reservadas", () => {
    assert.equal(validateSlug("admin").valid, false);
    assert.equal(validateSlug("panel").valid, false);
    assert.equal(validateSlug("profesionales").valid, false);
  });

  it("rechaza formatos inválidos o muy cortos", () => {
    assert.equal(validateSlug("ab").valid, false);
    assert.equal(validateSlug("Juan-Perez").valid, false);
    assert.equal(validateSlug("juan--perez").valid, false);
    assert.equal(validateSlug("-juan").valid, false);
  });
});

describe("resolveUniqueSlug", () => {
  it("resuelve duplicados agregando sufijo numérico", () => {
    const taken = ["juan-perez", "juan-perez-2"];
    assert.equal(resolveUniqueSlug("Juan Pérez", taken), "juan-perez-3");
  });

  it("evita palabras reservadas", () => {
    assert.equal(resolveUniqueSlug("panel", []), "panel-2");
  });
});

describe("calculateProfileCompleteness", () => {
  it("devuelve 100% cuando todos los pasos están completos", () => {
    const result = calculateProfileCompleteness({
      hasAvatar: true,
      bio: "Electricista domiciliario con más de 10 años de experiencia en Santiago.",
      servicesCount: 3,
      galleryCount: 2,
      whatsappPhone: "+56 9 1234 5678",
    });
    assert.equal(result.percentage, 100);
    assert.equal(result.completedCount, 5);
  });

  it("calcula porcentajes parciales correctamente", () => {
    const result = calculateProfileCompleteness({
      hasAvatar: false,
      bio: "Corto",
      servicesCount: 0,
      galleryCount: 0,
      whatsappPhone: "+56 9 8765 4321",
    });
    assert.equal(result.percentage, 20);
    assert.equal(result.completedCount, 1);
    assert.equal(result.steps.filter((s) => !s.completed).length, 4);
  });
});

