import { useEffect, useState } from 'react'
import { UtensilsCrossed } from 'lucide-react'

export function FoodImage({ src, alt = '', className = '', eager = false }) {
  const [loaded, setLoaded] = useState(false)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    setLoaded(false)
    setFailed(false)
  }, [src])

  if (!src || failed) {
    return (
      <div className={`food-image food-image--fallback ${className}`.trim()} role="img" aria-label={alt}>
        <UtensilsCrossed size={26} aria-hidden="true" />
        <span>Image unavailable</span>
      </div>
    )
  }

  return (
    <div className={`food-image ${loaded ? 'is-loaded' : ''} ${className}`.trim()}>
      <img
        src={src}
        alt={alt}
        loading={eager ? 'eager' : 'lazy'}
        onLoad={() => setLoaded(true)}
        onError={() => setFailed(true)}
      />
      {!loaded ? <span className="food-image__skeleton" aria-hidden="true" /> : null}
    </div>
  )
}
