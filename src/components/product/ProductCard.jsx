import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { formatPrice } from '../../utils/formatPrice'
import { useCart } from '../../hooks/useCart'
import { CartIcon, CheckIcon, StarIcon } from '../ui/Icons'
import ProductImage from '../ui/ProductImage'

export default function ProductCard({ product }) {
    const { slug, name, brand, price, oldPrice, rating, images, inStock, specs } = product
    const { addItem } = useCart()
    const [added, setAdded] = useState(false)
    const [error, setError] = useState('')
    const timerRef = useRef(null)
    const errorTimerRef = useRef(null)

    useEffect(
        () => () => {
            clearTimeout(timerRef.current)
            clearTimeout(errorTimerRef.current)
        },
        [],
    )

    async function handleAdd() {
        setError('')
        const ok = await addItem(product)

        if (!ok) {
            setError('Не вдалося додати товар у кошик. Спробуйте ще раз.')
            clearTimeout(errorTimerRef.current)
            errorTimerRef.current = setTimeout(() => setError(''), 4000)
            return
        }

        setAdded(true)
        clearTimeout(timerRef.current)
        timerRef.current = setTimeout(() => setAdded(false), 1500)
    }

    const discount = oldPrice && oldPrice > price ? Math.round((1 - price / oldPrice) * 100) : 0
    const keySpecs = specs ? Object.values(specs).slice(0, 2) : []

    return (
        <div className="group relative flex flex-col overflow-hidden rounded-2xl border border-line bg-white shadow-soft motion-safe:transition-all motion-safe:duration-200 hover:-translate-y-1 hover:shadow-soft-hover">
            <div className="relative aspect-square">
                <ProductImage
                    src={images?.[0]}
                    alt={name}
                    className="h-full w-full"
                    imgClassName="p-4 motion-safe:transition-transform motion-safe:duration-200 motion-safe:group-hover:scale-105"
                />
                {discount > 0 && (
                    <span className="absolute left-3 top-3 rounded-full bg-sun px-2.5 py-1 text-xs font-semibold text-ink">
                        -{discount}%
                    </span>
                )}
                {!inStock && (
                    <span className="absolute right-3 top-3 rounded-full bg-ink px-2.5 py-1 text-xs font-medium text-cream">
                        Немає в наявності
                    </span>
                )}
                <button
                    type="button"
                    onClick={handleAdd}
                    disabled={!inStock}
                    aria-label={added ? 'Додано в кошик' : `Додати ${name} в кошик`}
                    className="absolute bottom-3 right-3 z-10 rounded-full border border-line bg-white p-2.5 text-ink shadow-soft motion-safe:transition-colors hover:bg-sand disabled:cursor-not-allowed disabled:opacity-50"
                >
                    {added ? <CheckIcon className="h-5 w-5 text-ok" /> : <CartIcon className="h-5 w-5" />}
                </button>
            </div>

            <div className="flex flex-1 flex-col gap-1 p-4">
                <span className="text-xs font-semibold uppercase tracking-wider text-muted">{brand}</span>
                <h3 className="line-clamp-2 min-h-[2.5rem] text-sm font-medium text-ink">
                    <Link to={`/product/${slug}`} className="after:absolute after:inset-0 after:content-['']">
                        {name}
                    </Link>
                </h3>
                {keySpecs.length > 0 && <p className="line-clamp-1 text-xs text-muted">{keySpecs.join(' · ')}</p>}
                <div className="flex items-center gap-1 text-sm text-muted">
                    <StarIcon className="h-4 w-4 text-accent" />
                    <span>{rating}</span>
                </div>
                <div className="mt-auto flex items-baseline gap-2 pt-2">
                    <span className="font-display text-lg font-semibold text-ink">{formatPrice(price)}</span>
                    {oldPrice && <span className="text-sm text-muted line-through">{formatPrice(oldPrice)}</span>}
                </div>
                {error && (
                    <p role="alert" className="text-xs font-medium text-danger">
                        {error}
                    </p>
                )}
                <p className="flex items-center gap-1.5 text-xs text-muted">
                    <span
                        aria-hidden="true"
                        className={`h-1.5 w-1.5 rounded-full ${inStock ? 'bg-ok' : 'bg-danger'}`}
                    />
                    {inStock ? 'Є в наявності' : 'Немає в наявності'}
                </p>
            </div>
        </div>
    )
}
