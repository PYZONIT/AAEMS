import manifest from "./images.json";

/**
 * Asset manifest. Photographs come from the official site (aaems.in/images) and the school's own shoots;
 * originals live in /public/images and resized WebP copies in /public/images/opt.
 * See docs/ASSET-INVENTORY.md for subjects, sources and where each one is used.
 *
 * The list itself is in images.json, which the CMS also reads: it is the photo library editors choose
 * from in the admin. To add a photograph, export its WebP sizes to /public/images/opt as <key>-<width>.webp
 * and add a line to images.json.
 */
type Meta = { widths: readonly number[]; w: number; h: number; alt: string };

export const images: Record<keyof typeof manifest, Meta> = manifest;
export type ImageKey = keyof typeof manifest;

export function isImageKey(key: string): key is ImageKey {
  return Object.hasOwn(images, key);
}

export function imageSrc(key: ImageKey, width?: number) {
  const { widths } = images[key];
  const w = width && widths.includes(width) ? width : widths[widths.length - 1];
  return `/images/opt/${key}-${w}.webp`;
}

export function imageSrcSet(key: ImageKey) {
  return images[key].widths.map((w) => `/images/opt/${key}-${w}.webp ${w}w`).join(", ");
}

/**
 * A photograph chosen in the CMS: one from the library above (asset) or one an editor uploaded (upload,
 * with its files resolved by the API). position is the point kept in view when the frame crops it.
 */
export type ImageValue = {
  asset?: string;
  upload?: number;
  alt: string;
  position: string;
  /** Uploads only: the file for each width, its width and height */
  urls?: Record<string, string>;
  w?: number;
  h?: number;
};

export type Picture = { src: string; srcSet: string; w: number; h: number; alt: string; position?: string };

/** Everything an <img> needs for a library key or a CMS photograph. */
export function picture(image: ImageKey | ImageValue, preferWidth?: number): Picture {
  if (typeof image === "string") {
    const meta = images[image];
    return { src: imageSrc(image, preferWidth ?? meta.widths[Math.min(1, meta.widths.length - 1)]), srcSet: imageSrcSet(image), w: meta.w, h: meta.h, alt: meta.alt };
  }
  if (image.urls && image.w && image.h) {
    const widths = Object.keys(image.urls).map(Number).sort((a, b) => a - b);
    const pick = widths.find((w) => w >= (preferWidth ?? 1200)) ?? widths[widths.length - 1];
    return {
      src: image.urls[String(pick)],
      srcSet: widths.map((w) => `${image.urls![String(w)]} ${w}w`).join(", "),
      w: image.w,
      h: image.h,
      alt: image.alt,
      position: image.position,
    };
  }
  const key: ImageKey = image.asset && isImageKey(image.asset) ? image.asset : "main-building";
  return { ...picture(key, preferWidth), alt: image.alt || images[key].alt, position: image.position };
}
