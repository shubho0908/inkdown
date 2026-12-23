import type { Metadata } from "next";
import { SharedFolderPageContent } from "@/components/shared-folder-page-content";
import { extractMarkdownSummary } from "@/lib/markdown-summary";
import { getPublicFolderBySlug, getPublicFolderFileById } from "@/lib/db/public-folders";
import { createSiteUrl, getSiteUrlObject } from "@/lib/site-url";
import { createSocialImageSet } from "@/lib/social-metadata";
import { tagPublicFolderShare } from "@/lib/public-share-cache";

interface SharedFolderFilePageProps {
  params: Promise<{ slug: string; fileId: string }>;
}

export const revalidate = 86400;
export const dynamicParams = true;

// Nothing is prerendered; each file page is cached on its first visit.
export function generateStaticParams() {
  return [];
}

export async function generateMetadata({ params }: SharedFolderFilePageProps): Promise<Metadata> {
  const { slug, fileId } = await params;
  const [folder, file] = await Promise.all([
    getPublicFolderBySlug(slug),
    getPublicFolderFileById(slug, fileId),
  ]);

  if (!folder || !file) {
    return { title: "Not Found" };
  }

  const title = file.name.replace(/\.md$/, "");
  const description = extractMarkdownSummary(file.content, {
    fallback: `Read "${title}" from the shared folder "${folder.name}" on Inkdown.`,
    maxLength: 155,
  });
  const pageUrl = createSiteUrl(`/view/folder/${slug}/file/${fileId}`).toString();
  const socialImages = createSocialImageSet(
    `/view/folder/${slug}`,
    `Inkdown shared folder preview for ${folder.name}`,
  );

  return {
    title: `${title} - ${folder.name}`,
    description,
    metadataBase: getSiteUrlObject(),
    alternates: {
      canonical: pageUrl,
    },
    openGraph: {
      title: `${title} - ${folder.name}`,
      description,
      type: "article",
      locale: "en_US",
      siteName: "Inkdown",
      url: pageUrl,
      publishedTime: file.created_at,
      modifiedTime: file.updated_at,
      images: socialImages.openGraph,
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} - ${folder.name}`,
      description,
      images: socialImages.twitter,
    },
  };
}

export default async function SharedFolderFilePage({ params }: SharedFolderFilePageProps) {
  const { slug, fileId } = await params;
  await tagPublicFolderShare(slug);
  return <SharedFolderPageContent slug={slug} requestedFileId={fileId} viewerId={null} />;
}
