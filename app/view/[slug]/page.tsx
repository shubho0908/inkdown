import { SharedDocumentPageContent } from "@/components/shared-document-page-content";
import type { Metadata } from "next";
import { extractMarkdownSummary } from "@/lib/markdown-summary";
import { getPublicFileBySlug, listPublicFilesForSitemap } from "@/lib/public-files";
import { createSiteUrl, getSiteUrlObject } from "@/lib/site-url";
import { createSocialImageSet } from "@/lib/social-metadata";
import { tagPublicFileShare } from "@/lib/public-share-cache";

interface ViewPageProps {
  params: Promise<{ slug: string }>;
}

// Edits, unshares and deletes purge this page at once; the timer is only a backstop.
export const revalidate = 86400;
export const dynamicParams = true;

export async function generateStaticParams() {
  try {
    const files = await listPublicFilesForSitemap();
    const params: { slug: string }[] = [];
    for (const file of files) {
      if (file.slug) {
        params.push({ slug: file.slug });
      }
    }
    return params;
  } catch (error) {
    console.warn("Shared document static params lookup failed.", error);
    return [];
  }
}

export async function generateMetadata({ params }: ViewPageProps): Promise<Metadata> {
  const { slug } = await params;
  const file = await getPublicFileBySlug(slug);

  if (!file) {
    return { title: "Not Found" };
  }

  const title = file.name.replace(/\.md$/, "");
  const description = extractMarkdownSummary(file.content, {
    fallback: `Read "${title}" on Inkdown`,
    maxLength: 155,
  });
  const documentUrl = createSiteUrl(`/view/${slug}`).toString();
  const socialImages = createSocialImageSet(
    `/view/${slug}`,
    `Inkdown shared document preview for ${title}`,
  );

  return {
    title,
    description,
    metadataBase: getSiteUrlObject(),
    authors: file.username ? [{ name: file.username }] : undefined,
    alternates: {
      canonical: documentUrl,
    },
    openGraph: {
      title,
      description,
      type: "article",
      locale: "en_US",
      siteName: "Inkdown",
      url: documentUrl,
      publishedTime: file.created_at,
      modifiedTime: file.updated_at,
      authors: file.username ? [file.username] : undefined,
      images: socialImages.openGraph,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: socialImages.twitter,
    },
  };
}

export default async function ViewPage({ params }: ViewPageProps) {
  const { slug } = await params;
  await tagPublicFileShare(slug);
  return <SharedDocumentPageContent slug={slug} viewerId={null} />;
}
