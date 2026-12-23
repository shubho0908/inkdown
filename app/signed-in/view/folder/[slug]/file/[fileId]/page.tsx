import { generateMetadata as generatePublicMetadata } from "@/app/view/folder/[slug]/file/[fileId]/page";
import { SharedFolderPageContent } from "@/components/shared-folder-page-content";
import { getViewerId } from "@/lib/auth/session";

// Same page as the public file route, rendered per request so the owner is recognised.
export const dynamic = "force-dynamic";
export const generateMetadata = generatePublicMetadata;

export default async function SignedInFolderFilePage({
  params,
}: {
  params: Promise<{ slug: string; fileId: string }>;
}) {
  const { slug, fileId } = await params;
  return <SharedFolderPageContent slug={slug} requestedFileId={fileId} viewerId={getViewerId()} />;
}
