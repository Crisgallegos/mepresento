// Ejecutar: node --test scripts/test-storage-media.mjs
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  buildMediaStoragePath,
  getPublicMediaUrl,
  isOwnedMediaPath,
} from "../src/lib/storage/media.ts";

const USER_ID = "11111111-2222-3333-4444-555555555555";
const OTHER_USER_ID = "aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee";

describe("src/lib/storage/media.ts", () => {
  it("genera rutas seguras por usuario y tipo de archivo", () => {
    const path = buildMediaStoragePath({
      userId: USER_ID,
      kind: "gallery",
      mimeType: "image/webp",
      fileId: "trabajo-01",
    });
    assert.equal(path, `${USER_ID}/gallery/trabajo-01.webp`);
    assert.equal(isOwnedMediaPath(path, USER_ID), true);
    assert.equal(isOwnedMediaPath(path, OTHER_USER_ID), false);
  });

  it("rechaza tipos MIME no permitidos (como SVG) y UUIDs inválidos", () => {
    assert.throws(() =>
      buildMediaStoragePath({
        userId: USER_ID,
        kind: "avatar",
        mimeType: "image/svg+xml",
      })
    );
    assert.throws(() =>
      buildMediaStoragePath({
        userId: "../otro",
        kind: "avatar",
        mimeType: "image/jpeg",
      })
    );
  });

  it("rechaza path traversal y subcarpetas no permitidas en isOwnedMediaPath", () => {
    assert.equal(isOwnedMediaPath(`${USER_ID}/../otro/a.jpg`, USER_ID), false);
    assert.equal(isOwnedMediaPath(`${USER_ID}/privado/a.jpg`, USER_ID), false);
    assert.equal(isOwnedMediaPath(`${USER_ID}/avatar/a.svg`, USER_ID), false);
  });

  it("resuelve URL pública de Supabase Storage y respeta rutas locales", () => {
    const url = getPublicMediaUrl(
      `${USER_ID}/avatar/foto.webp`,
      "https://demo.supabase.co/"
    );
    assert.equal(
      url,
      `https://demo.supabase.co/storage/v1/object/public/professional-media/${USER_ID}/avatar/foto.webp`
    );
    assert.equal(getPublicMediaUrl("/avatars/carlos.webp"), "/avatars/carlos.webp");
    assert.equal(getPublicMediaUrl(null), null);
  });
});
