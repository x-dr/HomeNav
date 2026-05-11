import { useState } from 'react'
import { ensureUrlProtocol } from './url'

interface SiteIconProps {
  icon?: string
  title: string
  url: string
  className?: string
}

function isImageSource(value: string) {
  return /^(https?:\/\/|\/|data:image\/)/i.test(value)
}

function getFaviconUrl(siteUrl: string) {
  try {
    const url = new URL(ensureUrlProtocol(siteUrl))
    return `https://www.google.com/s2/favicons?sz=64&domain_url=${encodeURIComponent(url.origin)}`
  } catch {
    return null
  }
}

export function SiteIcon({
  icon,
  title,
  url,
  className,
}: SiteIconProps) {
  const [faviconFailed, setFaviconFailed] = useState(false)
  const [customImageFailed, setCustomImageFailed] = useState(false)
  const fallback = title.trim().slice(0, 2).toUpperCase()
  const customIcon = icon?.trim()
  const faviconUrl = getFaviconUrl(url)

  if (customIcon && isImageSource(customIcon) && !customImageFailed) {
    return (
      <img
        src={customIcon}
        alt=""
        className={className}
        loading="lazy"
        onError={() => setCustomImageFailed(true)}
      />
    )
  }

  if (faviconUrl && !faviconFailed) {
    return (
      <img
        src={faviconUrl}
        alt=""
        className={className}
        loading="lazy"
        referrerPolicy="no-referrer"
        onError={() => setFaviconFailed(true)}
      />
    )
  }

  return (
    <span className={className} aria-hidden="true">
      {customIcon || fallback}
    </span>
  )
}
