import { useEffect, useState } from 'react'
import { useParams, useSearchParams } from 'react-router-dom'
import { getBrands, getCategories } from '../api/products'
import ProductCard from '../components/product/ProductCard'
import ProductFilters from '../components/product/ProductFilters'
import Button from '../components/ui/Button'
import Pagination from '../components/ui/Pagination'
import Spinner from '../components/ui/Spinner'
import { useProducts } from '../hooks/useProducts'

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
    const [categoryName, setCategoryName] = useState('')
    const [isFiltersOpen, setIsFiltersOpen] = useState(false)
    const [resetVersion, setResetVersion] = useState(0)

    const { items, total, totalPages, loading, error } = useProducts({
        category: categorySlug,
        brand: brandParam,
        minPrice,
        maxPrice,
        search,
        sort,
        page,
    })

    useEffect(() => {
        let active = true

        Promise.all([getBrands(categorySlug), getCategories()])
            .then(([brandList, categoryList]) => {
                if (!active) return
                setBrands(brandList)
                const current = categoryList.find((category) => category.slug === categorySlug)
                setCategoryName(current ? current.name : '')
            })
            .catch(() => {
                if (!active) return
                setBrands([])
                setCategoryName('')
            })

        return () => {
            active = false
        }
    }, [categorySlug])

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
    const emptyResetLabel = activeFilterCount > 0 ? 'Скинути фільтри' : search ? 'Скинути пошук' : 'Скинути фільтри'

    const filtersKey = `${resetVersion}-${minPrice}-${maxPrice}`

    function handleEmptyReset() {
        resetFilters({ clearSearch: true })
    }

    return (
        <div className="mx-auto max-w-7xl px-4 py-6 sm:py-10">
            <h1 className="text-2xl font-bold text-neutral-900 sm:text-3xl">{categoryName || 'Каталог'}</h1>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-3">
                    <Button variant="secondary" size="sm" className="lg:hidden" onClick={() => setIsFiltersOpen(true)}>
                        Фільтри
                        {activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}
                    </Button>
                    {!loading && !error && <p className="text-sm text-neutral-500">Знайдено: {total}</p>}
                </div>

                <label className="flex items-center gap-2 text-sm text-neutral-600">
                    <span className="shrink-0">Сортування:</span>
                    <select
                        value={sort}
                        onChange={changeSort}
                        className="rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-900 focus:border-orange-400 focus:outline-none focus:ring-2 focus:ring-orange-100"
                    >
                        {SORT_OPTIONS.map((option) => (
                            <option key={option.value} value={option.value}>
                                {option.label}
                            </option>
                        ))}
                    </select>
                </label>
            </div>

            <div className="mt-6 flex gap-8">
                <aside className="hidden w-64 shrink-0 lg:block">
                    <div className="sticky top-24">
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
                        <div className="flex justify-center py-20">
                            <Spinner size="lg" />
                        </div>
                    ) : error ? (
                        <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600">
                            Не вдалося завантажити товари: {error}
                        </p>
                    ) : items.length === 0 ? (
                        <div className="rounded-xl border border-dashed border-neutral-300 py-16 text-center">
                            <p className="text-lg font-medium text-neutral-700">Нічого не знайдено</p>
                            <p className="mt-1 text-sm text-neutral-500">
                                Спробуйте змінити фільтри або пошуковий запит.
                            </p>
                            <Button className="mt-5" onClick={handleEmptyReset}>
                                {emptyResetLabel}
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
                    <div className="absolute inset-0 bg-neutral-900/40" onClick={() => setIsFiltersOpen(false)} />
                    <div className="absolute inset-y-0 left-0 w-80 max-w-[85vw] overflow-y-auto bg-white p-5 shadow-xl">
                        <div className="mb-4 flex items-center justify-between">
                            <h2 className="text-lg font-semibold text-neutral-900">Фільтри</h2>
                            <button
                                type="button"
                                onClick={() => setIsFiltersOpen(false)}
                                aria-label="Закрити фільтри"
                                className="rounded-lg p-1.5 text-neutral-600 hover:bg-neutral-100"
                            >
                                <svg
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    aria-hidden="true"
                                    className="h-5 w-5"
                                >
                                    <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
                                </svg>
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
