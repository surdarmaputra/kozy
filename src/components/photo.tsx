'use client'

import { useEffect, useRef, useState } from 'react'
import { cn } from '#/lib/utils'
import { resolvePhoto } from '#/lib/photo'

/** Sheet rows routinely ship without photos. An empty slot is fine, a broken
 *  image icon is not, so a missing or failed photo renders a quiet lit window
 *  instead. While the image downloads, a shimmer sits behind it so a slow
 *  connection never looks blank. */
export function Photo({
  src,
  alt,
  className,
  width,
  priority = false,
}: {
  src: string
  alt: string
  className?: string
  width?: number
  priority?: boolean
}) {
  const resolved = resolvePhoto(src, width)
  const [loadedSrc, setLoadedSrc] = useState<string | null>(null)
  const [failedSrc, setFailedSrc] = useState<string | null>(null)
  const imgRef = useRef<HTMLImageElement>(null)
  const loaded = loadedSrc === resolved

  useEffect(() => {
    const img = imgRef.current
    if (!img?.complete) return
    if (img.naturalWidth > 0) setLoadedSrc(resolved)
    else setFailedSrc(resolved)
  }, [resolved])

  if (!resolved || failedSrc === resolved) {
    return <WindowPanel className={className} />
  }

  return (
    <span className={cn('relative block overflow-hidden bg-muted', className)}>
      {loaded ? null : (
        <span
          aria-hidden
          className="absolute inset-0 animate-pulse bg-border"
        />
      )}
      <img
        ref={imgRef}
        src={resolved}
        alt={alt}
        loading={priority ? 'eager' : 'lazy'}
        fetchPriority={priority ? 'high' : 'auto'}
        decoding="async"
        onLoad={() => setLoadedSrc(resolved)}
        onError={() => setFailedSrc(resolved)}
        className="absolute inset-0 h-full w-full object-cover"
      />
    </span>
  )
}

function WindowPanel({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        'flex items-center justify-center overflow-hidden bg-night',
        className,
      )}
    >
      <svg viewBox="0 0 96 112" className="h-1/2 max-h-40">
        <rect width="96" height="104" rx="11" className="fill-wall" />
        <rect x="8" y="8" width="38" height="42" rx="4" className="fill-lit" />
        <rect x="50" y="8" width="38" height="42" rx="4" className="fill-lit" />
        <rect
          x="8"
          y="54"
          width="38"
          height="42"
          rx="4"
          className="fill-lamp"
        />
        <rect
          x="50"
          y="54"
          width="38"
          height="42"
          rx="4"
          className="fill-lamp"
        />
        <rect y="104" width="96" height="8" rx="4" className="fill-roof" />
      </svg>
    </span>
  )
}
