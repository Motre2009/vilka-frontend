import { Link, useParams } from 'react-router-dom'
import ProductGallery from '../components/product/ProductGallery'
import Button from '../components/ui/Button'
import Spinner from '../components/ui/Spinner'
import { useProduct } from '../hooks/useProduct'
import { formatPrice } from '../utils/formatPrice'

export default function ProductPage() {
    const { id } = useParams()
    const { product, categories, loading, error } = useProduct(id)

    if (loading) {
        return (
            <div className="flex justify-center py-20">
                <Spinner size="lg" />
            </div>
        )
    }

    if (error || !product) {
        return (
            <div className="mx-auto max-w-7xl px-4 py-20 text-center">
                <h1 className="text-2xl font-bold text-neutral-900">
                    Товар не знайдено
                </h1>
                <p className="mt-2 text-sm text-neutral-500">
                    Можливо, товар видалено або посилання недійсне.
                </p>
                <Button to="/catalog" className="mt-6">
                    До каталогу
                </Button>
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

    return (
        <div className="mx-auto max-w-7xl px-4 py-6 sm:py-10">
            <nav
                aria-label="Хлібні крихти"
                className="text-sm text-neutral-500"
            >
                <ol className="flex flex-wrap items-center gap-2">
                    <li>
                        <Link
                            to="/"
                            className="transition-colors hover:text-orange-600"
                        >
                            Головна
                        </Link>
                    </li>
                    <li aria-hidden="true">›</li>
                    <li>
                        {category ? (
                            <Link
                                to={`/catalog/${category.slug}`}
                                className="transition-colors hover:text-orange-600"
                            >
                                {category.name}
                            </Link>
                        ) : (
                            <Link
                                to="/catalog"
                                className="transition-colors hover:text-orange-600"
                            >
                                Каталог
                            </Link>
                        )}
                    </li>
                    <li aria-hidden="true">›</li>
                    <li
                        aria-current="page"
                        className="max-w-[60vw] truncate text-neutral-700 sm:max-w-xs"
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
                    <span className="text-sm font-medium uppercase tracking-wide text-neutral-500">
                        {product.brand}
                    </span>
                    <h1 className="mt-2 text-2xl font-bold text-neutral-900 sm:text-3xl">
                        {product.name}
                    </h1>

                    <div className="mt-3 flex items-center gap-2 text-sm text-neutral-600">
                        <svg
                            viewBox="0 0 20 20"
                            fill="currentColor"
                            aria-hidden="true"
                            className="h-4 w-4 text-orange-400"
                        >
                            <path d="M10 1.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L10 14.9l-5.2 2.7 1-5.8L1.5 7.7l5.9-.9L10 1.5z" />
                        </svg>
                        <span>{product.rating}</span>
                    </div>

                    <div className="mt-5 flex flex-wrap items-baseline gap-3">
                        <span className="text-3xl font-bold text-neutral-900">
                            {formatPrice(product.price)}
                        </span>
                        {product.oldPrice && (
                            <>
                                <span className="text-lg text-neutral-400 line-through">
                                    {formatPrice(product.oldPrice)}
                                </span>
                                {discount > 0 && (
                                    <span className="rounded-md bg-orange-100 px-2 py-1 text-sm font-semibold text-orange-700">
                                        -{discount}%
                                    </span>
                                )}
                            </>
                        )}
                    </div>

                    <p
                        className={`mt-4 text-sm font-medium ${
                            product.inStock
                                ? 'text-emerald-600'
                                : 'text-red-600'
                        }`}
                    >
                        {product.inStock
                            ? 'Є в наявності'
                            : 'Немає в наявності'}
                    </p>

                    <Button
                        className="mt-6 w-full sm:w-auto"
                        disabled={!product.inStock}
                    >
                        Додати в кошик
                    </Button>
                </div>
            </div>

            {specs.length > 0 && (
                <section className="mt-12">
                    <h2 className="text-xl font-bold text-neutral-900 sm:text-2xl">
                        Характеристики
                    </h2>
                    <div className="mt-4 overflow-hidden rounded-xl border border-neutral-200">
                        <table className="w-full text-sm">
                            <tbody>
                                {specs.map(([key, value], index) => (
                                    <tr
                                        key={key}
                                        className={
                                            index % 2 === 1
                                                ? 'bg-neutral-50'
                                                : 'bg-white'
                                        }
                                    >
                                        <th
                                            scope="row"
                                            className="w-1/2 px-4 py-3 text-left font-medium text-neutral-500"
                                        >
                                            {key}
                                        </th>
                                        <td className="px-4 py-3 text-neutral-900">
                                            {value}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </section>
            )}
        </div>
    )
}
