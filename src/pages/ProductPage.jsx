import { useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import ProductCard from '../components/product/ProductCard'
import ProductGallery from '../components/product/ProductGallery'
import Button from '../components/ui/Button'
import Spinner from '../components/ui/Spinner'
import {
    CheckIcon,
    ChevronIcon,
    PlugIcon,
    RefreshIcon,
    ShieldIcon,
    StarIcon,
    TruckIcon,
    WalletIcon,
} from '../components/ui/Icons'
import { useCart } from '../hooks/useCart'
import { useProductDetails } from '../hooks/useProductDetails'
import { formatPrice } from '../utils/formatPrice'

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
    const { id } = useParams()
    const { product, categories, similar, loading, error } =
        useProductDetails(id)
    const { addItem, getQuantity } = useCart()
    const [added, setAdded] = useState(false)
    const timerRef = useRef(null)

    useEffect(() => () => clearTimeout(timerRef.current), [])

    if (loading) {
        return (
            <div className="flex justify-center py-20">
                <Spinner size="lg" />
            </div>
        )
    }

    if (error || !product) {
        return (
            <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
                <div className="mx-auto max-w-lg rounded-2xl border border-dashed border-line bg-sand px-6 py-16 text-center">
                    <PlugIcon className="mx-auto h-10 w-10 text-muted" />
                    <h1 className="mt-4 text-2xl font-semibold text-ink sm:text-3xl">
                        Товар не знайдено
                    </h1>
                    <p className="mt-2 text-sm text-muted">
                        Можливо, товар видалено або посилання недійсне.
                    </p>
                    <Button to="/catalog" size="lg" className="mt-6">
                        До каталогу
                    </Button>
                </div>
            </div>
        )
    }

    const category = categories.find(
        (item) => item.id === product.categoryId
    )
    const discount = product.oldPrice
        ? Math.round((1 - product.price / product.oldPrice) * 100)
        : 0
    const specs = Object.entries(product.specs ?? {})
    const quantity = getQuantity(product.id)

    function handleAdd() {
        addItem(product)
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
                    <li
                        aria-current="page"
                        className="max-w-[60vw] truncate text-muted sm:max-w-xs"
                    >
                        {product.name}
                    </li>
                </ol>
            </nav>

            <div className="mt-6 grid gap-8 lg:grid-cols-2">
                <ProductGallery
                    key={product.id}
                    images={product.images}
                    name={product.name}
                />

                <div>
                    <div className="rounded-2xl border border-line bg-white p-5 shadow-soft sm:p-6 lg:sticky lg:top-28">
                        <span className="text-xs font-semibold uppercase tracking-wider text-muted">
                            {product.brand}
                        </span>
                        <h1 className="mt-2 text-2xl font-semibold text-ink sm:text-3xl">
                            {product.name}
                        </h1>

                        <div className="mt-3 flex items-center gap-2 text-sm text-muted">
                            <StarIcon className="h-4 w-4 text-accent" />
                            <span>{product.rating}</span>
                        </div>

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
                                className={`h-1.5 w-1.5 rounded-full ${
                                    product.inStock ? 'bg-ok' : 'bg-danger'
                                }`}
                            />
                            <span
                                className={
                                    product.inStock
                                        ? 'text-ok'
                                        : 'text-danger'
                                }
                            >
                                {product.inStock
                                    ? 'Є в наявності'
                                    : 'Немає в наявності'}
                            </span>
                        </p>

                        <Button
                            size="lg"
                            className="mt-6 w-full"
                            onClick={handleAdd}
                            disabled={!product.inStock}
                        >
                            {added ? (
                                <>
                                    <CheckIcon className="h-5 w-5" />
                                    Додано
                                </>
                            ) : (
                                'Додати в кошик'
                            )}
                        </Button>

                        {quantity > 0 && (
                            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-sm">
                                <span className="font-medium text-ink">
                                    У кошику: {quantity} шт.
                                </span>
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
                                <li
                                    key={title}
                                    className="flex items-start gap-3"
                                >
                                    <span className="rounded-xl bg-accent-soft p-2 text-ink">
                                        <Icon className="h-5 w-5" />
                                    </span>
                                    <div>
                                        <p className="text-sm font-semibold text-ink">
                                            {title}
                                        </p>
                                        <p className="mt-0.5 text-xs text-muted">
                                            {text}
                                        </p>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            </div>

            {specs.length > 0 && (
                <section className="mt-12">
                    <h2 className="text-xl font-semibold text-ink sm:text-2xl">
                        Характеристики
                    </h2>
                    <div className="mt-4 overflow-hidden rounded-2xl border border-line">
                        <table className="w-full text-sm">
                            <tbody>
                                {specs.map(([key, value], index) => (
                                    <tr
                                        key={key}
                                        className={
                                            index % 2 === 1
                                                ? 'bg-cream'
                                                : 'bg-white'
                                        }
                                    >
                                        <th
                                            scope="row"
                                            className="w-1/2 px-4 py-3 text-left font-medium text-muted"
                                        >
                                            {key}
                                        </th>
                                        <td className="px-4 py-3 text-ink">
                                            {value}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </section>
            )}

            {similar.length > 0 && (
                <section className="mt-12">
                    <h2 className="text-xl font-semibold text-ink sm:text-2xl">
                        Схожі товари
                    </h2>
                    <div className="mt-4 flex gap-4 overflow-x-auto pb-2 sm:grid sm:grid-cols-2 sm:overflow-visible lg:grid-cols-4">
                        {similar.map((item) => (
                            <div
                                key={item.id}
                                className="w-64 shrink-0 sm:w-auto"
                            >
                                <ProductCard product={item} />
                            </div>
                        ))}
                    </div>
                </section>
            )}
        </div>
    )
}
