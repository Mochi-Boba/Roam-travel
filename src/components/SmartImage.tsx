import { memo, useLayoutEffect, useRef, useState } from 'react'
import { isImageDecoded, markImageDecoded } from '../utils/imageUrl'

interface SmartImageProps {
  src: string
  fallbackSrc?: string
  alt: string
  className?: string
  loading?: 'eager' | 'lazy'
  fetchPriority?: 'high' | 'low' | 'auto'
}

/**
 * Image component with fallback support, async decoding, and zero-flash rendering
 * when the asset is already cached in memory or browser HTTP/SW cache.
 */
export const SmartImage = memo(function SmartImage({
  src,
  fallbackSrc,
  alt,
  className = '',
  loading = 'lazy',
  fetchPriority,
}: SmartImageProps) {
  const imgRef = useRef<HTMLImageElement | null>(null)
  const prevSrcRef = useRef<string>(src)
  const [activeSrc, setActiveSrc] = useState<string>(src)
  const [loaded, setLoaded] = useState<boolean>(() => isImageDecoded(src))

  useLayoutEffect(() => {
    let target = activeSrc
    if (prevSrcRef.current !== src) {
      prevSrcRef.current = src
      target = src
      setActiveSrc(src)
    }

    const el = imgRef.current
    if (
      el &&
      el.getAttribute('src') === target &&
      el.complete &&
      el.naturalWidth > 0
    ) {
      markImageDecoded(target)
      setLoaded(true)
    } else {
      setLoaded(isImageDecoded(target))
    }
  }, [src, activeSrc])

  return (
    <img
      ref={imgRef}
      src={activeSrc}
      alt={alt}
      loading={loading}
      decoding="async"
      fetchPriority={fetchPriority}
      onLoad={() => {
        markImageDecoded(activeSrc)
        setLoaded(true)
      }}
      onError={() => {
        if (fallbackSrc && activeSrc !== fallbackSrc) {
          setActiveSrc(fallbackSrc)
          setLoaded(isImageDecoded(fallbackSrc))
        }
      }}
      className={`${className} transition-opacity duration-300 ${
        loaded ? 'opacity-100' : 'opacity-0'
      }`}
    />
  )
})
