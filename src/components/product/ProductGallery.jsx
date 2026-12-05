import { useState } from 'react'
import ProductImage from '../ui/ProductImage'

export default function ProductGallery({ images, name }) {
    const [activeIndex, setActiveIndex] = useState(0)

    const gallery = images && images.length > 0 ? images : []
    const activeImage = gallery[activeIndex] ?? gallery[0]

    return (
        <div>
            <ProductImage
                src={activeImage}
                alt={name}
                className="aspect-square rounded-3xl bg-sand"
                imgClassName="p-6"
            />

            {gallery.length > 1 && (
                <div className="mt-3 grid grid-cols-4 gap-3">
                    {gallery.map((image, index) => (
                        <button
                            key={`${image}-${index}`}
                            type="button"
                            onClick={() => setActiveIndex(index)}
                            aria-label={`Зображення ${index + 1}`}
                            aria-pressed={index === activeIndex}
                            className={`aspect-square overflow-hidden rounded-xl border motion-safe:transition-colors ${
                                index === activeIndex
                                    ? 'border-ink'
                                    : 'border-line hover:border-ink'
                            }`}
                        >
                            <ProductImage
                                src={image}
                                alt=""
                                className="h-full w-full"
                                imgClassName="p-2"
                            />
                        </button>
                    ))}
                </div>
            )}
        </div>
    )
}
