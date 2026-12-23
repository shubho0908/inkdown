import { generateMetadata as generatePublicMetadata } from "@/app/view/folder/[slug]/page";
import { SharedFolderPageContent } from "@/components/shared-folder-page-content";
import { getViewerId } from "@/lib/auth/session";

// Same page as /view/folder/[slug], rendered per request so the owner is recognised.
export const dynamic = "force-dynamic";
export const generateMetadata = generatePublicMetadata;

export default async function SignedInFolderPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <SharedFolderPageContent slug={slug} viewerId={getViewerId()} />;
}
