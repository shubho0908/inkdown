import { generateMetadata as generatePublicMetadata } from "@/app/view/[slug]/page";
import { SharedDocumentPageContent } from "@/components/shared-document-page-content";
import { getViewerId } from "@/lib/auth/session";

// Same page as /view/[slug], rendered per request so the owner is recognised.
export const dynamic = "force-dynamic";
export const generateMetadata = generatePublicMetadata;

export default async function SignedInViewPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <SharedDocumentPageContent slug={slug} viewerId={getViewerId()} />;
}
