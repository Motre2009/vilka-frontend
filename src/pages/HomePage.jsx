import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getCategories, getProducts } from '../api/products'
import ProductCard from '../components/product/ProductCard'
import ProductCardSkeleton from '../components/product/ProductCardSkeleton'
import Button from '../components/ui/Button'
import ProductImage from '../components/ui/ProductImage'
import Skeleton from '../components/ui/Skeleton'
import {
    ArrowRightIcon,
    RefreshIcon,
    ShieldIcon,
    TruckIcon,
    WalletIcon,
} from '../components/ui/Icons'
import { formatPrice } from '../utils/formatPrice'

const ADVANTAGES = [
    {
        Icon: TruckIcon,
        title: 'Швидка доставка',
        text: 'Доставляємо по всій Україні за 1–3 дні.',
    },
    {
        Icon: ShieldIcon,
        title: 'Гарантія',
        text: 'Офіційна гарантія на всю техніку.',
    },
    {
        Icon: RefreshIcon,
        title: 'Повернення 14 днів',
        text: 'Обміняйте або поверніть без зайвих питань.',
    },
    {
        Icon: WalletIcon,
        title: 'Оплата при отриманні',
        text: 'Платите після перевірки замовлення.',
    },
]

function declOfNum(value, forms) {
    const count = Math.abs(value) % 100
    const last = count % 10

    if (count > 10 && count < 20) return forms[2]
    if (last > 1 && last < 5) return forms[1]
    if (last === 1) return forms[0]
    return forms[2]
}

const discountOf = (product) => 1 - product.price / product.oldPrice

function SectionHeading({ title }) {
    return (
        <div className="flex items-end justify-between gap-4">
            <h2 className="text-2xl font-semibold text-ink sm:text-3xl">
                {title}
            </h2>
            <Link
                to="/catalog"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink underline decoration-accent underline-offset-4 motion-safe:transition-colors hover:decoration-2"
            >
                Усі товари
                <ArrowRightIcon className="h-4 w-4" />
            </Link>
        </div>
    )
}

export default function HomePage() {
    const [categories, setCategories] = useState([])
    const [categoryCards, setCategoryCards] = useState([])
    const [saleProducts, setSaleProducts] = useState([])
    const [popularProducts, setPopularProducts] = useState([])
    const [totalProducts, setTotalProducts] = useState(0)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)

    useEffect(() => {
        let active = true

        async function load() {
            try {
                const [categoryList, allData, popularData] =
                    await Promise.all([
                        getCategories(),
                        getProducts({ limit: 100 }),
                        getProducts({ sort: 'rating', limit: 4 }),
                    ])

                const cards = await Promise.all(
                    categoryList.map((category) =>
                        getProducts({
                            category: category.slug,
                            limit: 1,
                        }).then((data) => ({
                            category,
                            product: data.items[0] ?? null,
                            total: data.total,
                        }))
                    )
                )

                if (!active) return

                const discounts = allData.items
                    .filter((product) => product.oldPrice)
                    .sort((a, b) => discountOf(b) - discountOf(a))
                    .slice(0, 4)

                setCategories(categoryList)
                setCategoryCards(cards)
                setTotalProducts(allData.total)
                setSaleProducts(discounts)
                setPopularProducts(popularData.items)
                setError(null)
            } catch (e) {
                if (active) setError(e.message)
            } finally {
                if (active) setLoading(false)
            }
        }

        load()

        return () => {
            active = false
        }
    }, [])

    const featured = popularProducts[0]

    return (
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-10 lg:px-8">
            <section className="grid items-center gap-8 lg:grid-cols-2">
                <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-muted">
                        Інтернет-магазин електроніки
                    </p>
                    <h1 className="mt-3 text-4xl font-semibold leading-[1.05] tracking-tight text-ink sm:text-5xl lg:text-6xl">
                        Підключайся до кращої техніки
                    </h1>
                    <p className="mt-4 max-w-xl text-base text-muted sm:text-lg">
                        Смартфони, ноутбуки, навушники та телевізори — усе для
                        життя й роботи. Швидка доставка по Україні.
                    </p>

                    <div className="mt-8 flex flex-wrap items-center gap-3">
                        <Button to="/catalog" size="lg">
                            До каталогу
                        </Button>
                        <a
                            href="#sale"
                            className="inline-flex items-center justify-center gap-2 rounded-xl border border-line bg-white px-6 py-3 text-base font-semibold text-ink motion-safe:transition-colors hover:bg-sand"
                        >
                            Дивитись знижки
                        </a>
                    </div>

                    <div className="mt-8 flex flex-wrap gap-6">
                        {loading ? (
                            <>
                                <Skeleton className="h-12 w-24 rounded-xl" />
                                <Skeleton className="h-12 w-24 rounded-xl" />
                            </>
                        ) : error ? null : (
                            <>
                                <div>
                                    <p className="font-display text-2xl font-semibold text-ink">
                                        {totalProducts}
                                    </p>
                                    <p className="text-sm text-muted">
                                        {declOfNum(totalProducts, [
                                            'товар',
                                            'товари',
                                            'товарів',
                                        ])}
                                    </p>
                                </div>
                                <div>
                                    <p className="font-display text-2xl font-semibold text-ink">
                                        {categories.length}
                                    </p>
                                    <p className="text-sm text-muted">
                                        {declOfNum(categories.length, [
                                            'категорія',
                                            'категорії',
                                            'категорій',
                                        ])}
                                    </p>
                                </div>
                            </>
                        )}
                    </div>
                </div>

                <div className="relative min-h-[360px] overflow-hidden rounded-3xl bg-sand p-6 sm:min-h-[440px]">
                    <span
                        aria-hidden="true"
                        className="absolute -right-10 -top-10 h-44 w-44 rounded-full bg-accent"
                    />
                    <span
                        aria-hidden="true"
                        className="absolute -left-8 bottom-16 h-28 w-28 rounded-3xl bg-sun"
                    />

                    {loading ? (
                        <div className="absolute inset-6 rounded-2xl bg-white p-6">
                            <Skeleton className="h-full w-full rounded-xl" />
                        </div>
                    ) : featured ? (
                        <>
                            <Link
                                to={`/product/${featured.id}`}
                                aria-label={featured.name}
                                className="relative z-10 mx-auto block w-[80%] max-w-sm"
                            >
                                <ProductImage
                                    src={featured.images?.[0]}
                                    alt={featured.name}
                                    className="aspect-square rounded-2xl"
                                    imgClassName="p-4 motion-safe:transition-transform motion-safe:duration-200 motion-safe:hover:scale-[1.03]"
                                />
                            </Link>
                            <div className="absolute bottom-4 left-4 z-10 max-w-[75%] rounded-2xl bg-white p-4 shadow-soft">
                                <p className="text-xs font-semibold uppercase tracking-wider text-muted">
                                    Хіт продажів
                                </p>
                                <p className="mt-1 font-display text-base font-semibold text-ink">
                                    {featured.name}
                                </p>
                                <p className="mt-1 text-sm text-muted">
                                    {formatPrice(featured.price)}
                                </p>
                            </div>
                        </>
                    ) : null}
                </div>
            </section>

            {error && (
                <p className="mt-8 rounded-xl border border-danger/20 bg-danger/10 px-4 py-3 text-sm text-danger">
                    Не вдалося завантажити дані: {error}
                </p>
            )}

            <section className="mt-10 sm:mt-14">
                <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
                    {ADVANTAGES.map(({ Icon, title, text }) => (
                        <div
                            key={title}
                            className="flex items-start gap-3 rounded-2xl border border-line bg-white p-4 shadow-soft"
                        >
                            <span className="rounded-xl bg-accent-soft p-2 text-ink">
                                <Icon className="h-5 w-5" />
                            </span>
                            <div>
                                <p className="text-sm font-semibold text-ink">
                                    {title}
                                </p>
                                <p className="mt-1 text-xs text-muted">
                                    {text}
                                </p>
                            </div>
                        </div>
                    ))}
                </div>
            </section>

            {!error && (
                <section className="mt-12 sm:mt-16">
                    <SectionHeading title="Категорії" />

                    {loading ? (
                        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:auto-rows-[220px]">
                            <Skeleton className="min-h-[220px] rounded-2xl sm:col-span-2 lg:row-span-2" />
                            <Skeleton className="min-h-[220px] rounded-2xl" />
                            <Skeleton className="min-h-[220px] rounded-2xl" />
                            <Skeleton className="min-h-[220px] rounded-2xl" />
                        </div>
                    ) : (
                        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:auto-rows-[220px]">
                            {categoryCards.map(({ category, product, total }, index) => (
                                <Link
                                    key={category.id}
                                    to={`/catalog/${category.slug}`}
                                    className={`group flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-white shadow-soft motion-safe:transition-all motion-safe:duration-200 hover:-translate-y-1 hover:shadow-soft-hover ${
                                        index === 0
                                            ? 'sm:col-span-2 lg:row-span-2'
                                            : ''
                                    }`}
                                >
                                    <ProductImage
                                        src={product?.images?.[0]}
                                        alt={product ? product.name : category.name}
                                        className="min-h-[140px] flex-1"
                                        imgClassName="p-6 motion-safe:transition-transform motion-safe:duration-200 motion-safe:group-hover:scale-[1.03]"
                                    />
                                    <div className="flex items-center justify-between gap-3 p-4">
                                        <div>
                                            <h3 className="font-display text-lg font-semibold text-ink">
                                                {category.name}
                                            </h3>
                                            <p className="mt-1 text-sm text-muted">
                                                {total}{' '}
                                                {declOfNum(total, [
                                                    'товар',
                                                    'товари',
                                                    'товарів',
                                                ])}
                                            </p>
                                        </div>
                                        <span className="rounded-full bg-sand p-2 text-ink motion-safe:transition-colors group-hover:bg-accent-soft">
                                            <ArrowRightIcon className="h-4 w-4" />
                                        </span>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    )}
                </section>
            )}

            {!error && (loading || saleProducts.length > 0) && (
                <section id="sale" className="mt-12 scroll-mt-24 sm:mt-16">
                    <SectionHeading title="Знижки" />
                    <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        {loading
                            ? Array.from({ length: 4 }, (_, index) => (
                                  <ProductCardSkeleton key={index} />
                              ))
                            : saleProducts.map((product) => (
                                  <ProductCard
                                      key={product.id}
                                      product={product}
                                  />
                              ))}
                    </div>
                </section>
            )}

            {!error && (
                <section className="mt-12 sm:mt-16">
                    <SectionHeading title="Хіти продажів" />
                    <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        {loading
                            ? Array.from({ length: 4 }, (_, index) => (
                                  <ProductCardSkeleton key={index} />
                              ))
                            : popularProducts.map((product) => (
                                  <ProductCard
                                      key={product.id}
                                      product={product}
                                  />
                              ))}
                    </div>
                </section>
            )}

            <section className="mt-12 sm:mt-16">
                <div className="rounded-3xl bg-ink px-6 py-10 text-cream sm:px-10 sm:py-12">
                    <h2 className="text-2xl font-semibold text-cream sm:text-3xl">
                        Не знаєте, що обрати?
                    </h2>
                    <p className="mt-3 max-w-xl text-sm text-cream/70 sm:text-base">
                        Перегляньте каталог — ми зібрали найкращу техніку за
                        приємними цінами.
                    </p>
                    <Button to="/catalog" size="lg" className="mt-6">
                        Відкрити каталог
                    </Button>
                </div>
            </section>
        </div>
    )
}
