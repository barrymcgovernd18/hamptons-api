import { describe, expect, test } from "bun:test";
import { addressKey, displayPhoto, isGenericPhoto, realPhotos } from "./display-photo.js";

const OG =
  "https://tfzkenrmzoxrkdntkada.supabase.co/storage/v1/object/public/listing-images/articles/og-hamptons-coastal.jpg";
const LIB =
  "https://tfzkenrmzoxrkdntkada.supabase.co/storage/v1/object/public/listing-images/articles/lib_hamptons_classic_estate.jpg";
const WILLS = "https://cdn.example.com/listings/16-wills-point.jpg";
const MLS =
  "https://c8df8a41cf6851329c37-1626a054a54d8cef02a324905c73d1b4.ssl.cf5.rackcdn.com/92/59/EELI_LSTHD1/927459/927459-P4V55YgSV4PTjchx.jpg";
const REAL = "https://tfzkenrmzoxrkdntkada.supabase.co/storage/v1/object/public/listing-images/articles/dune_cottage_1.jpg";

describe("displayPhoto", () => {
  test("drops the shared brand card, stock library, unsplash, and wills point", () => {
    expect(displayPhoto(OG)).toBeNull();
    expect(displayPhoto(LIB)).toBeNull();
    expect(displayPhoto(WILLS)).toBeNull();
    expect(isGenericPhoto("https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800")).toBe(true);
    expect(displayPhoto("https://example.com/hamptons-01.jpg")).toBeNull();
    expect(displayPhoto("https://example.com/east-hampton-unedited-hero.jpg")).toBeNull();
  });

  test("keeps a real listing or property photo", () => {
    expect(displayPhoto(MLS)).toBe(MLS);
    expect(displayPhoto(REAL)).toBe(REAL);
    expect(displayPhoto("")).toBeNull();
    expect(displayPhoto(null)).toBeNull();
  });
});

describe("realPhotos", () => {
  test("prefers a real photo stored beside a generic primary", () => {
    const photos = realPhotos(OG, JSON.stringify([LIB, REAL, MLS, REAL]));
    expect(photos).toEqual([REAL, MLS]);
  });

  test("returns an empty gallery when every candidate is generic", () => {
    expect(realPhotos(OG, [LIB, WILLS])).toEqual([]);
  });

  test("reads url fields from a photos json object", () => {
    expect(realPhotos([{ url: REAL, caption: "front" }, { url: OG }])).toEqual([REAL]);
  });
});

describe("addressKey", () => {
  test("matches a comp street to a full listing address", () => {
    expect(addressKey("14 St Mary's Lane, Amagansett, NY 11930")).toBe(
      addressKey("14 St Marys Ln")
    );
  });
});
