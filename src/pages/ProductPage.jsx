import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import ProductCard from '../components/product/ProductCard'
import ProductDescription from '../components/product/ProductDescription'
import ProductGallery from '../components/product/ProductGallery'
import ProductSpecs from '../components/product/ProductSpecs'
import ReviewsSection from '../components/product/ReviewsSection'
import Button from '../components/ui/Button'
import Spinner from '../components/ui/Spinner'
import {
    CheckIcon,
    ChevronIcon,
    RefreshIcon,
    ShieldIcon,
    StarIcon,
    TruckIcon,
    WalletIcon,
} from '../components/ui/Icons'
import ErrorState from '../components/ui/ErrorState'
import Tabs from '../components/ui/Tabs'
import { useCart } from '../hooks/useCart'
import { useProductDetails } from '../hooks/useProductDetails'
import { formatPrice } from '../utils/formatPrice'
import { formatReviewCount } from '../utils/formatReviewCount'

const TAB_IDS = ['description', 'specs', 'reviews']

const BENEFITS = [
    {
        Icon: TruckIcon,
        title: 'Доставка',
        text: 'По всій Україні',
    },
    {
        Icon: ShieldIcon,
        title: 'Гарантія',
        text: 'На всю техніку',
    },
    {
        Icon: RefreshIcon,
        title: 'Повернення',
        text: 'Без зайвих питань',
    },
    {
        Icon: WalletIcon,
        title: 'Оплата при отриманні',
        text: 'Після перевірки',
    },
]

export default function ProductPage() {
    const { slug } = useParams()
    const location = useLocation()
    const navigate = useNavigate()
    const { product, categories, similar, loading, error, retry } = useProductDetails(slug)
    const { addItem, getQuantity } = useCart()
    const [added, setAdded] = useState(false)
    const [addError, setAddError] = useState('')
    const timerRef = useRef(null)
    const reviewTimerRef = useRef(null)

    useEffect(
        () => () => {
            clearTimeout(timerRef.current)
            clearTimeout(reviewTimerRef.current)
        },
        [],
    )

    useEffect(() => {
        if (!loading && location.hash === '#reviews') {
            document.getElementById('reviews')?.scrollIntoView({ block: 'start' })
        }
    }, [loading, location.hash])

    const hash = location.hash.slice(1)
    const activeTab = TAB_IDS.includes(hash) ? hash : 'description'

    function handleTabChange(id) {
        navigate(
            { pathname: location.pathname, search: location.search, hash: `#${id}` },
            { replace: true },
        )
    }

    function handleReviewsClick(event) {
        event.preventDefault()
        handleTabChange('reviews')
        document.getElementById('reviews')?.scrollIntoView({ block: 'start' })
    }

    function handleReviewAdded() {
        clearTimeout(reviewTimerRef.current)
        reviewTimerRef.current = setTimeout(() => retry(), 1200)
    }

    if (loading) {
        return (
            <div className="flex justify-center py-20">
                <Spinner size="lg" />
            </div>
        )
    }

    if (error?.kind === 'not_found') {
        return (
            <div className="mx-auto max-w-lg px-4 py-20 text-center">
                <h1 className="text-2xl font-semibold text-ink">Товар не знайдено</h1>
                <p className="mt-2 text-sm text-muted">Можливо, його вже немає або посилання неправильне.</p>
                <Link to="/catalog" className="mt-6 inline-block underline">
                    До каталогу
                </Link>
            </div>
        )
    }

    if (error || !product) {
        return (
            <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
                <ErrorState error={error} onRetry={retry} />
            </div>
        )
    }

    const category = categories.find((item) => item.id === product.categoryId)
    const discount = product.oldPrice ? Math.round((1 - product.price / product.oldPrice) * 100) : 0
    const rating = Number.isFinite(Number(product.rating)) ? Number(product.rating) : 0
    const reviewCount = Number.isFinite(Number(product.reviewCount))
        ? Math.max(0, Math.trunc(Number(product.reviewCount)))
        : 0
    const keySpecs = Object.values(product.specs ?? {}).slice(0, 3).map(String)
    const quantity = getQuantity(product.id)

    async function handleAdd() {
        setAddError('')
        const ok = await addItem(product)

        if (!ok) {
            setAddError('Не вдалося додати товар у кошик. Спробуйте ще раз.')
            return
        }

        setAdded(true)
        clearTimeout(timerRef.current)
        timerRef.current = setTimeout(() => setAdded(false), 1500)
    }

    return (
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-10 lg:px-8">
            <nav aria-label="Хлібні крихти" className="text-sm text-muted">
                <ol className="flex flex-wrap items-center gap-2">
                    <li>
                        <Link
                            to="/"
                            className="text-ink underline decoration-accent underline-offset-4 motion-safe:transition-colors hover:decoration-2"
                        >
                            Головна
                        </Link>
                    </li>
                    <li aria-hidden="true">
                        <ChevronIcon className="h-3.5 w-3.5 text-muted" />
                    </li>
                    <li>
                        {category ? (
                            <Link
                                to={`/catalog/${category.slug}`}
                                className="text-ink underline decoration-accent underline-offset-4 motion-safe:transition-colors hover:decoration-2"
                            >
                                {category.name}
                            </Link>
                        ) : (
                            <Link
                                to="/catalog"
                                className="text-ink underline decoration-accent underline-offset-4 motion-safe:transition-colors hover:decoration-2"
                            >
                                Каталог
                            </Link>
                        )}
                    </li>
                    <li aria-hidden="true">
                        <ChevronIcon className="h-3.5 w-3.5 text-muted" />
                    </li>
                    <li aria-current="page" className="max-w-[60vw] truncate text-muted sm:max-w-xs">
                        {product.name}
                    </li>
                </ol>
            </nav>

            <div className="mt-6 grid gap-8 lg:grid-cols-2">
                <ProductGallery key={product.id} images={product.images} name={product.name} />

                <div>
                    <div className="rounded-2xl border border-line bg-white p-5 shadow-soft sm:p-6 lg:sticky lg:top-28">
                        <span className="text-xs font-semibold uppercase tracking-wider text-muted">
                            {product.brand}
                        </span>
                        <h1 className="mt-2 text-2xl font-semibold text-ink sm:text-3xl">{product.name}</h1>

                        <div className="mt-3 flex flex-wrap items-center gap-2 text-sm text-muted">
                            <StarIcon className="h-4 w-4 text-accent" />
                            <span>{rating}</span>
                            <span aria-hidden="true">·</span>
                            <a
                                href="#reviews"
                                onClick={handleReviewsClick}
                                className="underline decoration-accent underline-offset-4 motion-safe:transition-colors hover:decoration-2"
                            >
                                {formatReviewCount(reviewCount)}
                            </a>
                        </div>

                        {keySpecs.length > 0 && (
                            <p className="mt-3 line-clamp-1 text-xs text-muted">
                                {keySpecs.join(' · ')}
                            </p>
                        )}

                        <div className="mt-5 flex flex-wrap items-baseline gap-3">
                            <span className="font-display text-3xl font-semibold text-ink">
                                {formatPrice(product.price)}
                            </span>
                            {product.oldPrice && (
                                <>
                                    <span className="text-lg text-muted line-through">
                                        {formatPrice(product.oldPrice)}
                                    </span>
                                    {discount > 0 && (
                                        <span className="rounded-full bg-sun px-2.5 py-1 text-sm font-semibold text-ink">
                                            -{discount}%
                                        </span>
                                    )}
                                </>
                            )}
                        </div>

                        <p className="mt-4 flex items-center gap-1.5 text-sm font-medium">
                            <span
                                aria-hidden="true"
                                className={`h-1.5 w-1.5 rounded-full ${product.inStock ? 'bg-ok' : 'bg-danger'}`}
                            />
                            <span className={product.inStock ? 'text-ok' : 'text-danger'}>
                                {product.inStock ? 'Є в наявності' : 'Немає в наявності'}
                            </span>
                        </p>

                        <Button size="lg" className="mt-6 w-full" onClick={handleAdd} disabled={!product.inStock}>
                            {added ? (
                                <>
                                    <CheckIcon className="h-5 w-5" />
                                    Додано
                                </>
                            ) : (
                                'Додати в кошик'
                            )}
                        </Button>

                        {addError && (
                            <p role="alert" className="mt-2 text-sm font-medium text-danger">
                                {addError}
                            </p>
                        )}

                        {quantity > 0 && (
                            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-sm">
                                <span className="font-medium text-ink">У кошику: {quantity} шт.</span>
                                <Link
                                    to="/cart"
                                    className="font-medium text-ink underline decoration-accent underline-offset-4 motion-safe:transition-colors hover:decoration-2"
                                >
                                    Перейти в кошик
                                </Link>
                            </div>
                        )}

                        <ul className="mt-5 space-y-3 border-t border-line pt-5">
                            {BENEFITS.map(({ Icon, title, text }) => (
                                <li key={title} className="flex items-start gap-3">
                                    <span className="rounded-xl bg-accent-soft p-2 text-ink">
                                        <Icon className="h-5 w-5" />
                                    </span>
                                    <div>
                                        <p className="text-sm font-semibold text-ink">{title}</p>
                                        <p className="mt-0.5 text-xs text-muted">{text}</p>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            </div>

            <section id="reviews" className="mt-12 scroll-mt-28">
                <h2 className="sr-only">Детальна інформація про товар</h2>
                <Tabs
                    tabs={[
                        { id: 'description', label: 'Опис' },
                        { id: 'specs', label: 'Характеристики' },
                        { id: 'reviews', label: 'Відгуки', count: reviewCount },
                    ]}
                    activeId={activeTab}
                    onChange={handleTabChange}
                    panels={{
                        description: <ProductDescription product={product} />,
                        specs: <ProductSpecs specs={product.specs} />,
                        reviews: <ReviewsSection product={product} onReviewAdded={handleReviewAdded} />,
                    }}
                />
            </section>

            {similar.length > 0 && (
                <section className="mt-12">
                    <h2 className="text-xl font-semibold text-ink sm:text-2xl">Схожі товари</h2>
                    <div className="mt-4 flex gap-4 overflow-x-auto pb-2 sm:grid sm:grid-cols-2 sm:overflow-visible lg:grid-cols-4">
                        {similar.map((item) => (
                            <div key={item.id} className="w-64 shrink-0 sm:w-auto">
                                <ProductCard product={item} />
                            </div>
                        ))}
                    </div>
                </section>
            )}
        </div>
    )
}
