import { memo, useLayoutEffect, useRef, useState } from 'react'
import { isImageDecoded, markImageDecoded } from '../utils/imageUrl'

interface SmartImageProps {
  src: string
  srcSet?: string
  sizes?: string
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
  srcSet,
  sizes,
  fallbackSrc,
  alt,
  className = '',
  loading = 'lazy',
  fetchPriority,
}: SmartImageProps) {
  const imgRef = useRef<HTMLImageElement | null>(null)
  const [prevSrc, setPrevSrc] = useState<string>(src)
  const [activeSrc, setActiveSrc] = useState<string>(src)
  const [useSrcSet, setUseSrcSet] = useState<boolean>(Boolean(srcSet))
  const [loaded, setLoaded] = useState<boolean>(() => isImageDecoded(src))

  if (prevSrc !== src) {
    setPrevSrc(src)
    setActiveSrc(src)
    setUseSrcSet(Boolean(srcSet))
    setLoaded(isImageDecoded(src))
  }

  useLayoutEffect(() => {
    const el = imgRef.current
    if (
      el &&
      el.getAttribute('src') === activeSrc &&
      el.complete &&
      el.naturalWidth > 0
    ) {
      markImageDecoded(activeSrc)
      setLoaded(true)
    }
  }, [activeSrc])

  return (
    <img
      ref={imgRef}
      src={activeSrc}
      srcSet={useSrcSet ? srcSet : undefined}
      sizes={useSrcSet ? sizes : undefined}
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
          setUseSrcSet(false)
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
