import { Link } from 'react-router-dom'
import { formatPrice } from '../../utils/formatPrice'

export default function ProductCard({ product }) {
    const { id, name, brand, price, oldPrice, rating, images, inStock } = product

    return (
        <Link
            to={`/product/${id}`}
            className="group flex flex-col overflow-hidden rounded-xl border border-neutral-200 bg-white transition-shadow hover:shadow-lg"
        >
            <div className="relative aspect-[4/3] bg-neutral-50">
                <img
                    src={images?.[0]}
                    alt={name}
                    loading="lazy"
                    className="h-full w-full object-contain p-4 transition-transform duration-300 group-hover:scale-105"
                />
                {!inStock && (
                    <span className="absolute left-3 top-3 rounded-md bg-neutral-800/90 px-2 py-1 text-xs font-medium text-white">
                        Немає в наявності
                    </span>
                )}
            </div>

            <div className="flex flex-1 flex-col gap-1 p-4">
                <span className="text-xs font-medium uppercase tracking-wide text-neutral-500">
                    {brand}
                </span>
                <h3 className="line-clamp-2 min-h-[2.5rem] text-sm font-medium text-neutral-900">
                    {name}
                </h3>
                <div className="flex items-center gap-1 text-sm text-neutral-600">
                    <svg
                        viewBox="0 0 20 20"
                        fill="currentColor"
                        aria-hidden="true"
                        className="h-4 w-4 text-orange-400"
                    >
                        <path d="M10 1.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L10 14.9l-5.2 2.7 1-5.8L1.5 7.7l5.9-.9L10 1.5z" />
                    </svg>
                    <span>{rating}</span>
                </div>
                <div className="mt-auto flex items-baseline gap-2 pt-2">
                    <span className="text-lg font-bold text-neutral-900">{formatPrice(price)}</span>
                    {oldPrice && (
                        <span className="text-sm text-neutral-400 line-through">
                            {formatPrice(oldPrice)}
                        </span>
                    )}
                </div>
            </div>
        </Link>
    )
}
