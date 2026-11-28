import Image from "next/image";

/** Product photo through next/image: lazy-loaded, resized and served as AVIF/WebP. */
export default function ItemImage({
  src, alt, height, sizes = "(max-width: 480px) 50vw, 240px", priority = false, style,
}: { src: string; alt: string; height?: number | string; sizes?: string; priority?: boolean; style?: React.CSSProperties }) {
  return (
    <div className="pic ph-img" style={{ height, ...style }}>
      <Image src={src} alt={alt} fill sizes={sizes} priority={priority} unoptimized={src.startsWith("blob:")} />
    </div>
  );
}
