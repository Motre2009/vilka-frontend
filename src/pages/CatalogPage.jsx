import { useEffect, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { getBrands, getCategories } from '../api/products'
import ProductCard from '../components/product/ProductCard'
import ProductCardSkeleton from '../components/product/ProductCardSkeleton'
import ProductFilters from '../components/product/ProductFilters'
import Button from '../components/ui/Button'
import Pagination from '../components/ui/Pagination'
import { ChevronIcon, CloseIcon, FilterIcon, PlugIcon } from '../components/ui/Icons'
import ErrorState from '../components/ui/ErrorState'
import { useCatalog } from '../hooks/useCatalog'
import { pickRootCategories } from '../utils/categories'
import { formatPrice } from '../utils/formatPrice'

const SORT_OPTIONS = [
    { value: 'default', label: 'За замовчуванням' },
    { value: 'price_asc', label: 'Ціна ↑' },
    { value: 'price_desc', label: 'Ціна ↓' },
    { value: 'rating', label: 'За рейтингом' },
]

function sanitizePrice(value) {
    const trimmed = String(value).trim()
    if (trimmed === '') return ''

    const number = Number(trimmed)
    if (!Number.isFinite(number) || number < 0) return ''

    return String(Math.trunc(number))
}

export default function CatalogPage() {
    const { categorySlug } = useParams()
    const [searchParams, setSearchParams] = useSearchParams()

    const brandParam = searchParams.get('brand') ?? ''
    const selectedBrands = brandParam ? brandParam.split(',').filter(Boolean) : []
    const minPrice = searchParams.get('minPrice') ?? ''
    const maxPrice = searchParams.get('maxPrice') ?? ''
    const search = searchParams.get('search') ?? ''
    const sortParam = searchParams.get('sort') ?? 'default'
    const sort = SORT_OPTIONS.some((option) => option.value === sortParam) ? sortParam : 'default'
    const page = Math.max(1, Number(searchParams.get('page')) || 1)

    const [brands, setBrands] = useState([])
    const [categories, setCategories] = useState([])
    const [categoryName, setCategoryName] = useState('')
    const [isFiltersOpen, setIsFiltersOpen] = useState(false)
    const [resetVersion, setResetVersion] = useState(0)

    const { items, total, totalPages, loading, error, retry } = useCatalog({
        category: categorySlug,
        brand: brandParam,
        minPrice,
        maxPrice,
        search,
        sort,
        page,
    })

    const rootCategories = pickRootCategories(categories)

    useEffect(() => {
        if (loading || error || totalPages <= 0 || page <= totalPages) return

        setSearchParams(
            (prev) => {
                const next = new URLSearchParams(prev)

                if (totalPages <= 1) next.delete('page')
                else next.set('page', String(totalPages))

                return next
            },
            { replace: true },
        )
    }, [loading, error, page, totalPages, setSearchParams])

    useEffect(() => {
        let active = true

        getCategories()
            .then((list) => {
                if (!active) return
                setCategories(list)
                const current = list.find((category) => category.slug === categorySlug)
                setCategoryName(current ? current.name : '')
            })
            .catch(() => {
                if (!active) return
                setCategories([])
                setCategoryName('')
            })

        getBrands()
            .then((list) => {
                if (active) setBrands(list)
            })
            .catch(() => {
                if (active) setBrands([])
            })

        return () => {
            active = false
        }
    }, [categorySlug])

    useEffect(() => {
        if (!isFiltersOpen) return

        function handleKeyDown(event) {
            if (event.key === 'Escape') setIsFiltersOpen(false)
        }

        window.addEventListener('keydown', handleKeyDown)

        return () => window.removeEventListener('keydown', handleKeyDown)
    }, [isFiltersOpen])

    function updateParams(updater) {
        setSearchParams((prev) => {
            const next = new URLSearchParams(prev)
            updater(next)
            return next
        })
    }

    function toggleBrand(brand) {
        updateParams((next) => {
            const current = (next.get('brand') ?? '').split(',').filter(Boolean)
            const updated = current.includes(brand) ? current.filter((item) => item !== brand) : [...current, brand]

            if (updated.length > 0) next.set('brand', updated.join(','))
            else next.delete('brand')

            next.delete('page')
        })
    }

    function removeBrandFilter(brand) {
        updateParams((next) => {
            const current = (next.get('brand') ?? '').split(',').filter(Boolean)
            const updated = current.filter((item) => item !== brand)

            if (updated.length > 0) next.set('brand', updated.join(','))
            else next.delete('brand')

            next.delete('page')
        })
    }

    function removeParam(key) {
        updateParams((next) => {
            next.delete(key)
            next.delete('page')
        })
    }

    function applyPrice(min, max) {
        updateParams((next) => {
            const nextMin = sanitizePrice(min)
            const nextMax = sanitizePrice(max)

            if (nextMin) next.set('minPrice', nextMin)
            else next.delete('minPrice')

            if (nextMax) next.set('maxPrice', nextMax)
            else next.delete('maxPrice')

            next.delete('page')
        })
    }

    function changeSort(event) {
        const value = event.target.value

        updateParams((next) => {
            if (value === 'default') next.delete('sort')
            else next.set('sort', value)

            next.delete('page')
        })
    }

    function changePage(nextPage) {
        updateParams((next) => {
            if (nextPage <= 1) next.delete('page')
            else next.set('page', String(nextPage))
        })

        window.scrollTo({ top: 0, behavior: 'smooth' })
    }

    function resetFilters({ clearSearch = false } = {}) {
        setResetVersion((value) => value + 1)

        updateParams((next) => {
            next.delete('brand')
            next.delete('minPrice')
            next.delete('maxPrice')
            next.delete('page')
            if (clearSearch) next.delete('search')
        })
    }

    const activeFilterCount = selectedBrands.length + (minPrice ? 1 : 0) + (maxPrice ? 1 : 0)
    const hasActiveFilters = activeFilterCount > 0 || Boolean(search)

    const filtersKey = `${resetVersion}-${minPrice}-${maxPrice}`

    function handleEmptyReset() {
        resetFilters({ clearSearch: true })
    }

    const categoryParams = new URLSearchParams(searchParams)
    categoryParams.delete('page')
    const categoryQuery = categoryParams.toString()
    const withCategoryQuery = (path) => (categoryQuery ? `${path}?${categoryQuery}` : path)

    const heading = categorySlug ? categoryName || 'Категорія' : 'Усі товари'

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
                    {categorySlug ? (
                        <>
                            <li>
                                <Link
                                    to="/catalog"
                                    className="text-ink underline decoration-accent underline-offset-4 motion-safe:transition-colors hover:decoration-2"
                                >
                                    Каталог
                                </Link>
                            </li>
                            <li aria-hidden="true">
                                <ChevronIcon className="h-3.5 w-3.5 text-muted" />
                            </li>
                            <li aria-current="page" className="text-muted">
                                {categoryName || 'Категорія'}
                            </li>
                        </>
                    ) : (
                        <li aria-current="page" className="text-muted">
                            Каталог
                        </li>
                    )}
                </ol>
            </nav>

            <h1 className="mt-4 text-4xl font-semibold tracking-tight text-ink sm:text-5xl">{heading}</h1>

            <div className="mt-6 flex gap-2 overflow-x-auto pb-1">
                <Link
                    to={withCategoryQuery('/catalog')}
                    aria-current={!categorySlug ? 'page' : undefined}
                    className={`shrink-0 rounded-full border px-4 py-2 text-sm font-medium motion-safe:transition-colors ${
                        !categorySlug ? 'border-ink bg-ink text-cream' : 'border-line bg-white text-ink hover:bg-sand'
                    }`}
                >
                    Усі
                </Link>
                {rootCategories.map((category) => {
                    const isActive = categorySlug === category.slug

                    return (
                        <Link
                            key={category.id}
                            to={withCategoryQuery(`/catalog/${category.slug}`)}
                            aria-current={isActive ? 'page' : undefined}
                            className={`shrink-0 rounded-full border px-4 py-2 text-sm font-medium motion-safe:transition-colors ${
                                isActive
                                    ? 'border-ink bg-ink text-cream'
                                    : 'border-line bg-white text-ink hover:bg-sand'
                            }`}
                        >
                            {category.name}
                        </Link>
                    )
                })}
            </div>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-3">
                    <Button variant="secondary" size="sm" className="lg:hidden" onClick={() => setIsFiltersOpen(true)}>
                        <FilterIcon className="h-4 w-4" />
                        Фільтри
                        {activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}
                    </Button>
                    {!loading && !error && <p className="text-sm text-muted">Знайдено: {total}</p>}
                </div>

                <label className="flex items-center gap-2 text-sm text-muted">
                    <span className="shrink-0">Сортування:</span>
                    <span className="relative">
                        <select
                            value={sort}
                            onChange={changeSort}
                            className="appearance-none rounded-xl border border-line bg-white py-2 pl-3 pr-9 text-sm text-ink focus:border-ink focus:outline-none focus:ring-2 focus:ring-accent-soft"
                        >
                            {SORT_OPTIONS.map((option) => (
                                <option key={option.value} value={option.value}>
                                    {option.label}
                                </option>
                            ))}
                        </select>
                        <ChevronIcon className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 rotate-90 text-muted" />
                    </span>
                </label>
            </div>

            {hasActiveFilters && (
                <div className="mt-4 flex flex-wrap gap-2">
                    {selectedBrands.map((brandSlug) => {
                        const brand = brands.find((item) => item.slug === brandSlug)
                        const brandName = brand ? brand.name : brandSlug

                        return (
                            <button
                                key={`brand-${brandSlug}`}
                                type="button"
                                onClick={() => removeBrandFilter(brandSlug)}
                                aria-label={`Прибрати фільтр: Бренд ${brandName}`}
                                className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white py-1 pl-3 pr-2 text-sm text-ink motion-safe:transition-colors hover:bg-sand"
                            >
                                <span>Бренд: {brandName}</span>
                                <CloseIcon className="h-3.5 w-3.5 text-muted" />
                            </button>
                        )
                    })}
                    {minPrice && (
                        <button
                            type="button"
                            onClick={() => removeParam('minPrice')}
                            aria-label={`Прибрати фільтр: ціна від ${formatPrice(Number(minPrice))}`}
                            className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white py-1 pl-3 pr-2 text-sm text-ink motion-safe:transition-colors hover:bg-sand"
                        >
                            <span>від {formatPrice(Number(minPrice))}</span>
                            <CloseIcon className="h-3.5 w-3.5 text-muted" />
                        </button>
                    )}
                    {maxPrice && (
                        <button
                            type="button"
                            onClick={() => removeParam('maxPrice')}
                            aria-label={`Прибрати фільтр: ціна до ${formatPrice(Number(maxPrice))}`}
                            className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white py-1 pl-3 pr-2 text-sm text-ink motion-safe:transition-colors hover:bg-sand"
                        >
                            <span>до {formatPrice(Number(maxPrice))}</span>
                            <CloseIcon className="h-3.5 w-3.5 text-muted" />
                        </button>
                    )}
                    {search && (
                        <button
                            type="button"
                            onClick={() => removeParam('search')}
                            aria-label={`Прибрати фільтр: пошук ${search}`}
                            className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white py-1 pl-3 pr-2 text-sm text-ink motion-safe:transition-colors hover:bg-sand"
                        >
                            <span>Пошук: {search}</span>
                            <CloseIcon className="h-3.5 w-3.5 text-muted" />
                        </button>
                    )}
                </div>
            )}

            <div className="mt-6 flex gap-8">
                <aside className="hidden w-64 shrink-0 lg:block">
                    <div className="sticky top-28">
                        <ProductFilters
                            key={filtersKey}
                            brands={brands}
                            selectedBrands={selectedBrands}
                            minPrice={minPrice}
                            maxPrice={maxPrice}
                            onToggleBrand={toggleBrand}
                            onApplyPrice={applyPrice}
                            onReset={() => resetFilters()}
                        />
                    </div>
                </aside>

                <div className="min-w-0 flex-1">
                    {loading ? (
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                            {Array.from({ length: 6 }, (_, index) => (
                                <ProductCardSkeleton key={index} />
                            ))}
                        </div>
                    ) : error ? (
                        <ErrorState error={error} onRetry={retry} />
                    ) : items.length === 0 ? (
                        <div className="rounded-2xl border border-dashed border-line bg-sand px-6 py-16 text-center">
                            <PlugIcon className="mx-auto h-10 w-10 text-muted" />
                            <p className="mt-4 text-lg font-semibold text-ink">Нічого не знайдено</p>
                            <p className="mt-1 text-sm text-muted">Спробуйте змінити фільтри або пошуковий запит.</p>
                            <Button className="mt-5" onClick={handleEmptyReset}>
                                Скинути фільтри
                            </Button>
                        </div>
                    ) : (
                        <>
                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                                {items.map((product) => (
                                    <ProductCard key={product.id} product={product} />
                                ))}
                            </div>
                            <Pagination page={page} totalPages={totalPages} onPageChange={changePage} />
                        </>
                    )}
                </div>
            </div>

            {isFiltersOpen && (
                <div className="fixed inset-0 z-50 lg:hidden">
                    <div className="absolute inset-0 bg-ink/40" onClick={() => setIsFiltersOpen(false)} />
                    <div className="absolute inset-x-0 bottom-0 max-h-[85vh] overflow-y-auto rounded-t-3xl bg-cream p-5 shadow-soft-hover">
                        <div aria-hidden="true" className="mx-auto mb-4 h-1 w-10 rounded-full bg-line" />
                        <div className="mb-4 flex items-center justify-between">
                            <h2 className="text-lg font-semibold text-ink">Фільтри</h2>
                            <button
                                type="button"
                                onClick={() => setIsFiltersOpen(false)}
                                aria-label="Закрити фільтри"
                                className="rounded-xl p-1.5 text-muted motion-safe:transition-colors hover:bg-sand hover:text-ink"
                            >
                                <CloseIcon className="h-5 w-5" />
                            </button>
                        </div>
                        <ProductFilters
                            key={filtersKey}
                            brands={brands}
                            selectedBrands={selectedBrands}
                            minPrice={minPrice}
                            maxPrice={maxPrice}
                            onToggleBrand={toggleBrand}
                            onApplyPrice={applyPrice}
                            onReset={() => {
                                resetFilters()
                                setIsFiltersOpen(false)
                            }}
                        />
                    </div>
                </div>
            )}
        </div>
    )
}
