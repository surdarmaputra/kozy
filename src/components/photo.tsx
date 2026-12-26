'use client'

import { useEffect, useRef, useState } from 'react'
import { cn } from '#/lib/utils'
import { resolvePhoto } from '#/lib/photo'

/** Sheet rows routinely ship without photos. An empty slot is fine, a broken
 *  image icon is not, so render a neutral surface instead. While the image
 *  downloads, a shimmer sits behind it so a slow connection never looks blank. */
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
  const imgRef = useRef<HTMLImageElement>(null)
  const loaded = loadedSrc === resolved

  useEffect(() => {
    if (imgRef.current?.complete) setLoadedSrc(resolved)
  }, [resolved])

  if (!resolved) {
    return <div aria-hidden className={cn('bg-muted', className)} />
  }

  return (
    <span className={cn('relative block overflow-hidden bg-muted', className)}>
      {loaded ? null : (
        <span
          aria-hidden
          className="absolute inset-0 animate-pulse bg-accent"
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
        onError={() => setLoadedSrc(resolved)}
        className="absolute inset-0 h-full w-full object-cover"
      />
    </span>
  )
}
