import { apiGet } from './client'

function mapProduct(raw) {
    const price = Number(raw.price)
    const oldPriceValue = Number(raw.oldPrice)

    return {
        id: Number(raw.id),
        slug: raw.slug,
        name: raw.name,
        description: raw.description ?? '',
        brand: raw.brand ?? '',
        brandSlug: raw.brandSlug ?? '',
        price,
        oldPrice:
            Number.isFinite(oldPriceValue) && oldPriceValue > price
                ? oldPriceValue
                : undefined,
        stockQuantity: Number(raw.stockQuantity),
        inStock: Boolean(raw.inStock),
        rating: Number(raw.rating),
        reviewCount: Number(raw.reviewCount),
        images: raw.images ?? [],
        categoryId: Number(raw.categoryId),
        specs: raw.specs ?? {},
    }
}

export async function getProducts({
    category,
    brand,
    minPrice,
    maxPrice,
    search,
    sort = 'default',
    page = 1,
    limit = 6,
} = {}) {
    const params = new URLSearchParams()

    if (category) params.set('category', category)

    if (brand) {
        const brandsValue = Array.isArray(brand) ? brand.join(',') : String(brand)
        if (brandsValue) params.set('brands', brandsValue)
    }

    if (minPrice !== '' && minPrice != null) {
        params.set('minPrice', String(minPrice))
    }
    if (maxPrice !== '' && maxPrice != null) {
        params.set('maxPrice', String(maxPrice))
    }
    if (search) params.set('search', search)
    if (sort && sort !== 'default') params.set('sort', sort)

    const safePage = Math.max(1, Number(page) || 1)
    const safeLimit = Math.min(100, Math.max(1, Number(limit) || 6))

    params.set('page', String(safePage))
    params.set('limit', String(safeLimit))

    const data = await apiGet(`/api/products?${params.toString()}`)

    return {
        items: Array.isArray(data.items) ? data.items.map(mapProduct) : [],
        total: Number(data.total) || 0,
        page: Number(data.page) || safePage,
        limit: Number(data.limit) || safeLimit,
        totalPages: Number(data.totalPages) || 0,
    }
}

let categoriesPromise = null

export function getCategories() {
    if (!categoriesPromise) {
        categoriesPromise = apiGet('/api/categories')
            .then((data) => (Array.isArray(data) ? data : []))
            .catch((error) => {
                categoriesPromise = null
                throw error
            })
    }

    return categoriesPromise
}

let brandsPromise = null

export function getBrands() {
    if (!brandsPromise) {
        brandsPromise = apiGet('/api/brands')
            .then((data) => (Array.isArray(data) ? data : []))
            .catch((error) => {
                brandsPromise = null
                throw error
            })
    }

    return brandsPromise
}

export async function getProductBySlug(slug) {
    const raw = await apiGet(`/api/products/${encodeURIComponent(slug)}`)
    return mapProduct(raw)
}
