import Image from "next/image";
import type { CSSProperties } from "react";

// Intrinsic sizes of the site's image families, so the browser reserves space (no layout shift).
const SIZES: [RegExp, number, number][] = [
  [/-desktop\.(jpg|jpeg|webp|png)$/, 1200, 750],
  [/-phone\.webp$/, 538, 1096],
  [/\/instagram\//, 521, 653],
  [/codifykit-logo-/, 388, 89],
  [/codifykit-icon-/, 64, 64],
];

type Props = { src?: string | null; alt: string; className?: string; style?: CSSProperties; priority?: boolean };

export default function Img({ src, alt, className, style, priority }: Props) {
  if (!src) return null;
  const size = SIZES.find(([re]) => re.test(src));
  if (size)
    return <Image src={src} alt={alt} width={size[1]} height={size[2]} className={className} style={style} priority={priority} loading={priority ? undefined : "lazy"} decoding="async" />;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt={alt} className={className} style={style} loading={priority ? "eager" : "lazy"} decoding="async" />;
}
