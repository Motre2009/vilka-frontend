import { useState } from 'react'
import { PlugIcon } from './Icons'

export default function ProductImage({
    src,
    alt = '',
    className = '',
    imgClassName = '',
}) {
    const [failedSrc, setFailedSrc] = useState(null)
    const showFallback = !src || failedSrc === src

    return (
        <div
            className={`relative flex items-center justify-center overflow-hidden bg-sand ${className}`}
        >
            {showFallback ? (
                <div className="flex flex-col items-center gap-2 px-4 text-center text-muted">
                    <PlugIcon className="h-8 w-8 text-accent" />
                    <span className="text-xs font-medium">
                        Фото скоро з'явиться
                    </span>
                </div>
            ) : (
                <img
                    src={src}
                    alt={alt}
                    loading="lazy"
                    onError={() => setFailedSrc(src)}
                    className={`h-full w-full object-contain mix-blend-multiply ${imgClassName}`}
                />
            )}
        </div>
    )
}
