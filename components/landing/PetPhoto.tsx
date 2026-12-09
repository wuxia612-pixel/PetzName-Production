import { petSrc, petSrcSet, type PetImage } from "@/lib/pet-images";

type PetPhotoProps = {
  image: PetImage;
  /** Rendered CSS width in px, used for the intrinsic size and the default `sizes`. */
  width: number;
  sizes?: string;
  className?: string;
  priority?: boolean;
};

/** Pre-sized WebP pet photo (see scripts/build-pet-images.mjs). */
export function PetPhoto({ image, width, sizes, className, priority = false }: PetPhotoProps) {
  return <img
    className={className}
    src={petSrc(image)}
    srcSet={petSrcSet(image)}
    sizes={sizes ?? `${width}px`}
    width={width}
    height={Math.round(width / image.ratio)}
    alt={image.alt}
    aria-hidden={image.alt ? undefined : true}
    loading={priority ? "eager" : "lazy"}
    fetchPriority={priority ? "high" : undefined}
    decoding="async"
    draggable={false}
  />;
}
