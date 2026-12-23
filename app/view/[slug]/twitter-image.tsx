import OpenGraphImage, { alt, contentType, size } from "./opengraph-image";

export { alt, contentType, size };

export const runtime = "nodejs";
export const revalidate = 86400;

export function generateStaticParams() {
  return [];
}

export default OpenGraphImage;
