import type { CSSProperties } from "react";
import { images, imageSrc, imageSrcSet, type ImageKey } from "@/data/images";

type Props = {
  name: ImageKey;
  /** Overrides the manifest's default alt text. Pass "" for decorative use. */
  alt?: string;
  sizes?: string;
  /** Load eagerly and with high priority (above-the-fold images only). */
  priority?: boolean;
  position?: string;
  className?: string;
  parallax?: boolean;
};

/** A responsive school photograph, served from the pre-optimised WebP set. */
export default function Photo({ name, alt, sizes = "100vw", priority, position, className, parallax }: Props) {
  const meta = images[name];
  const style: CSSProperties | undefined = position ? { objectPosition: position } : undefined;
  return (
    <img
      className={className}
      src={imageSrc(name, meta.widths[Math.min(1, meta.widths.length - 1)])}
      srcSet={imageSrcSet(name)}
      sizes={sizes}
      alt={alt ?? meta.alt}
      width={meta.w}
      height={meta.h}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : undefined}
      decoding="async"
      style={style}
      data-parallax-img={parallax ? "" : undefined}
    />
  );
}
