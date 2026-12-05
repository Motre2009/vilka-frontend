import { useState } from 'react'

export default function ProductGallery({ images, name }) {
    const [activeIndex, setActiveIndex] = useState(0)

    const gallery = images && images.length > 0 ? images : []
    const activeImage = gallery[activeIndex] ?? gallery[0]

    return (
        <div>
            <div className="flex aspect-square items-center justify-center overflow-hidden rounded-xl border border-neutral-200 bg-neutral-50 p-6">
                {activeImage ? (
                    <img
                        src={activeImage}
                        alt={name}
                        className="h-full w-full object-contain"
                    />
                ) : (
                    <span className="text-sm text-neutral-400">
                        Зображення відсутнє
                    </span>
                )}
            </div>

            {gallery.length > 1 && (
                <div className="mt-3 grid grid-cols-4 gap-3">
                    {gallery.map((image, index) => (
                        <button
                            key={`${image}-${index}`}
                            type="button"
                            onClick={() => setActiveIndex(index)}
                            aria-label={`Зображення ${index + 1}`}
                            aria-pressed={index === activeIndex}
                            className={`aspect-square overflow-hidden rounded-lg border bg-neutral-50 p-2 transition-colors ${
                                index === activeIndex
                                    ? 'border-orange-500 ring-2 ring-orange-200'
                                    : 'border-neutral-200 hover:border-orange-300'
                            }`}
                        >
                            <img
                                src={image}
                                alt=""
                                className="h-full w-full object-contain"
                            />
                        </button>
                    ))}
                </div>
            )}
        </div>
    )
}
