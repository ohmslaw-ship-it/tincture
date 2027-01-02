import { getImageProps } from "next/image";
import { HERO_IMAGE } from "@/lib/colours";

export function HeroPhoto() {
  const common = {
    alt: "Tincture bottles",
    sizes: "100vw",
    priority: true,
  };
  const {
    props: { srcSet: desktop },
  } = getImageProps({
    ...common,
    src: HERO_IMAGE.src,
    width: 3840,
    height: 2160,
    quality: 90,
  });
  const {
    props: { srcSet: mobile, ...img },
  } = getImageProps({
    ...common,
    src: HERO_IMAGE.mobile,
    width: 1200,
    height: 1800,
    quality: 90,
  });

  return (
    <picture>
      <source media="(max-width: 820px)" srcSet={mobile} />
      <source media="(min-width: 821px)" srcSet={desktop} />
      <img {...img} alt={common.alt} />
    </picture>
  );
}
