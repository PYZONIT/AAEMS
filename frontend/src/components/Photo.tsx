import type { CSSProperties } from "react";
import { picture, type ImageKey, type ImageValue } from "@/data/images";

type Props = {
  /** A library key, or a photograph chosen in the CMS (which carries its own description and focus). */
  name: ImageKey | ImageValue;
  /** Overrides the photograph's description. Pass "" for decorative use. */
  alt?: string;
  sizes?: string;
  /** Load eagerly and with high priority (above-the-fold images only). */
  priority?: boolean;
  /** The point kept in view when cropped. A CMS photograph's own focus wins over this. */
  position?: string;
  className?: string;
  parallax?: boolean;
};

/** A responsive school photograph: the pre-optimised WebP set, or an upload's WebP copies. */
export default function Photo({ name, alt, sizes = "100vw", priority, position, className, parallax }: Props) {
  const pic = picture(name);
  const focus = typeof name === "object" ? name.position || position : position;
  const style: CSSProperties | undefined = focus ? { objectPosition: focus } : undefined;
  return (
    <img
      className={className}
      src={pic.src}
      srcSet={pic.srcSet}
      sizes={sizes}
      alt={alt ?? pic.alt}
      width={pic.w}
      height={pic.h}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : undefined}
      decoding="async"
      style={style}
      data-parallax-img={parallax ? "" : undefined}
    />
  );
}
