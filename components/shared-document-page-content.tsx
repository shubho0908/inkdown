import { InkdownLogo } from "@/components/inkdown-logo";
import { JsonLd } from "@/components/json-ld";
import { PublicMarkdownPreview } from "@/components/public-markdown-preview";
import { SharedCopyButton } from "@/components/shared-copy-button";
import { ThemeToggle } from "@/components/theme-toggle";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { extractMarkdownSummary } from "@/lib/markdown-summary";
import { getPublicFileBySlug } from "@/lib/public-files";
import { createSiteUrl, getSiteUrl } from "@/lib/site-url";

interface SharedDocumentPageContentProps {
  slug: string;
  /** Signed-in viewer, or null on the cached route that anonymous visitors get. */
  viewerId: string | null | Promise<string | null>;
}

export async function SharedDocumentPageContent({
  slug,
  viewerId,
}: SharedDocumentPageContentProps) {
  const [file, resolvedViewerId] = await Promise.all([getPublicFileBySlug(slug), viewerId]);

  if (!file) {
    notFound();
  }

  const isOwner = resolvedViewerId === file.user_id;

  const title = file.name.replace(/\.md$/, "");
  const description = extractMarkdownSummary(file.content, {
    fallback: `Read "${title}" on Inkdown`,
    maxLength: 155,
  });
  const updatedAt = new Date(file.updated_at).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
  const siteUrl = getSiteUrl();
  const documentUrl = createSiteUrl(`/view/${slug}`).toString();
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: title,
    description,
    url: documentUrl,
    datePublished: file.created_at,
    dateModified: file.updated_at,
    publisher: {
      "@type": "Organization",
      name: "Inkdown",
      url: siteUrl,
      logo: {
        "@type": "ImageObject",
        url: createSiteUrl("/icon.svg").toString(),
      },
    },
  };

  return (
    <div className="min-h-svh bg-background">
      <JsonLd id="public-file-structured-data" data={structuredData} />
      <header className="sticky top-0 z-50 border-b bg-background/80 backdrop-blur-md supports-[backdrop-filter]:bg-background/60">
        <div className="mx-auto flex h-14 max-w-4xl items-center justify-between gap-3 px-4 sm:px-6">
          <Link href="/" prefetch={false}>
            <InkdownLogo size="sm" />
          </Link>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Link
              href="/auth/sign-up"
              prefetch={false}
              className="inline-flex h-8 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-md bg-primary px-3 text-sm font-medium text-primary-foreground outline-none transition-colors hover:bg-primary/90 focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
            >
              Start writing
              <ArrowRight aria-hidden="true" className="ml-1.5 size-3.5" />
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-6 sm:px-6 sm:py-8">
        <article>
          <header className="mb-8 border-b pb-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div className="min-w-0">
                <h1 className="text-balance text-3xl font-semibold tracking-tight [overflow-wrap:anywhere] sm:text-4xl">
                  {title}
                </h1>
                <p className="mt-2 text-sm text-muted-foreground">Last updated on {updatedAt}</p>
              </div>
              {!isOwner && (
                <SharedCopyButton
                  shareSlug={slug}
                  itemName={file.name}
                  itemType="file"
                  label="full"
                  className="w-full shrink-0 sm:w-auto"
                />
              )}
            </div>
          </header>
          <PublicMarkdownPreview content={file.content} headingBaseLevel={2} />
        </article>
      </main>

      <footer className="border-t py-8">
        <div className="mx-auto max-w-4xl px-4 text-center text-sm text-muted-foreground sm:px-6">
          <p>
            Shared via{" "}
            <Link
              href="/"
              prefetch={false}
              className="text-primary underline underline-offset-4 hover:text-primary/80"
            >
              Inkdown
            </Link>
          </p>
        </div>
      </footer>
    </div>
  );
}
