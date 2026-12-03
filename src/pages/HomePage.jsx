import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getCategories, getProducts } from '../api/products'
import ProductCard from '../components/product/ProductCard'
import Button from '../components/ui/Button'
import Spinner from '../components/ui/Spinner'

const categoryGradients = [
    'from-orange-400 to-amber-500',
    'from-rose-400 to-orange-500',
    'from-sky-400 to-indigo-500',
    'from-emerald-400 to-teal-500',
]

export default function HomePage() {
    const [categories, setCategories] = useState([])
    const [products, setProducts] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)

    useEffect(() => {
        let active = true

        Promise.all([getCategories(), getProducts({ sort: 'rating', limit: 4 })])
            .then(([categoriesData, productsData]) => {
                if (!active) return
                setCategories(categoriesData)
                setProducts(productsData.items)
            })
            .catch((e) => {
                if (active) setError(e.message)
            })
            .finally(() => {
                if (active) setLoading(false)
            })

        return () => {
            active = false
        }
    }, [])

    return (
        <div className="mx-auto max-w-7xl px-4 py-6 sm:py-10">
            <section className="overflow-hidden rounded-2xl bg-gradient-to-br from-orange-500 via-orange-500 to-amber-400 px-6 py-12 text-white sm:px-10 sm:py-16">
                <div className="max-w-2xl">
                    <p className="text-sm font-medium uppercase tracking-widest text-orange-100">
                        Vilka — техніка для життя
                    </p>
                    <h1 className="mt-3 text-3xl font-bold leading-tight sm:text-5xl">
                        Техніка, що надихає
                    </h1>
                    <p className="mt-4 max-w-xl text-base text-orange-50 sm:text-lg">
                        Смартфони, ноутбуки, навушники та телевізори за
                        найкращими цінами. Швидка доставка по всій Україні.
                    </p>
                    <Button to="/catalog" variant="light" className="mt-6">
                        До каталогу
                    </Button>
                </div>
            </section>

            {error ? (
                <p className="mt-10 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600">
                    Не вдалося завантажити дані: {error}
                </p>
            ) : loading ? (
                <div className="flex justify-center py-20">
                    <Spinner size="lg" />
                </div>
            ) : (
                <>
                    <section className="mt-12">
                        <h2 className="text-2xl font-bold text-neutral-900">
                            Категорії
                        </h2>
                        <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-4">
                            {categories.map((category, index) => (
                                <Link
                                    key={category.id}
                                    to={`/catalog/${category.slug}`}
                                    className={`flex min-h-28 items-end rounded-xl bg-gradient-to-br p-4 text-lg font-semibold text-white shadow-sm transition-transform hover:-translate-y-0.5 hover:shadow-md ${
                                        categoryGradients[
                                            index % categoryGradients.length
                                        ]
                                    }`}
                                >
                                    {category.name}
                                </Link>
                            ))}
                        </div>
                    </section>

                    <section className="mt-12">
                        <div className="flex items-baseline justify-between">
                            <h2 className="text-2xl font-bold text-neutral-900">
                                Популярні товари
                            </h2>
                            <Link
                                to="/catalog"
                                className="text-sm font-medium text-orange-600 transition-colors hover:text-orange-700"
                            >
                                Усі товари
                            </Link>
                        </div>
                        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                            {products.map((product) => (
                                <ProductCard
                                    key={product.id}
                                    product={product}
                                />
                            ))}
                        </div>
                    </section>
                </>
            )}
        </div>
    )
}
