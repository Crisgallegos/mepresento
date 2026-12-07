// Ejecutar: node --test scripts/test-auth-redirect.mjs
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { safeNextPath } from "../src/lib/auth/redirect.ts";

describe("safeNextPath (prevención de open redirect)", () => {
  it("acepta rutas internas relativas válidas", () => {
    assert.equal(safeNextPath("/panel"), "/panel");
    assert.equal(
      safeNextPath("/panel/perfil?tab=1#contacto"),
      "/panel/perfil?tab=1#contacto"
    );
    assert.equal(safeNextPath("/admin"), "/admin");
  });

  it("rechaza URLs externas y vectores comunes de open redirect", () => {
    for (const bad of [
      "https://evil.com",
      "http://evil.com/panel",
      "//evil.com",
      "/\\evil.com",
      "\\\\evil.com",
      "/panel\\..\\evil",
      "javascript:alert(1)",
      "evil.com",
      " //evil.com",
      "/\t/evil.com",
      "/\n/evil.com",
    ]) {
      assert.equal(safeNextPath(bad), "/panel", `Debió rechazar: ${bad}`);
    }
  });

  it("usa el valor por defecto ante vacío o tipos inválidos", () => {
    assert.equal(safeNextPath(undefined), "/panel");
    assert.equal(safeNextPath(null), "/panel");
    assert.equal(safeNextPath(""), "/panel");
    assert.equal(safeNextPath("https://x.com", "/login"), "/login");
  });
});
