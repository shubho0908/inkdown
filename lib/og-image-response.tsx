import { ImageResponse } from 'next/og'
import { OgCard } from '@/lib/og-card'
import { getOgFonts } from '@/lib/og-fonts'
import { getOgLogoUrl } from '@/lib/og-shared'
import { getSiteUrl } from '@/lib/site-url'

export const OG_IMAGE_SIZE = {
  width: 1200,
  height: 630,
} as const

interface CreateOgImageResponseOptions {
  title: string
  preview?: string
  username?: string | null
  isDoc?: boolean
  baseUrl?: string
}

export async function createOgImageResponse({
  title,
  preview = '',
  username,
  isDoc = false,
  baseUrl = getSiteUrl(),
}: CreateOgImageResponseOptions) {
  const [fonts, logoUrl] = await Promise.all([
    getOgFonts(),
    getOgLogoUrl(),
  ])

  const response = new ImageResponse(
    <OgCard
      title={title}
      preview={preview}
      username={username}
      isDoc={isDoc}
      baseUrl={baseUrl}
      logoUrl={logoUrl}
    />,
    {
      ...OG_IMAGE_SIZE,
      fonts,
    },
  )

  // ImageResponse sets its own Cache-Control, which stops Next from sending the
  // route's `revalidate`. Without that, Vercel treats a cached image as stale at once.
  response.headers.delete('Cache-Control')
  return response
}
