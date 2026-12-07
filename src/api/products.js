import { apiGet } from './client'

const CATEGORIES = [
    { id: 2, slug: 'smartphones', name: 'Смартфони' },
    { id: 4, slug: 'laptops', name: 'Ноутбуки' },
    { id: 5, slug: 'headphones', name: 'Навушники' },
    { id: 6, slug: 'tvs', name: 'Телевізори' },
]

function mapProduct(raw) {
    const price = Number(raw.price)
    const oldPrice = Number(raw.oldPrice)

    return {
        id: raw.id,
        slug: raw.slug,
        name: raw.name,
        description: raw.description ?? '',
        brand: raw.brand,
        price,
        oldPrice: oldPrice > price ? oldPrice : undefined,
        inStock: Boolean(raw.inStock),
        rating: Number(raw.rating),
        images: raw.images ?? [],
        categoryId: raw.categoryId,
        specs: raw.specs ?? {},
    }
}

let allProductsPromise = null

async function loadAllProducts() {
    const pageSize = 50
    const seen = new Set()
    const result = []

    for (let page = 1; page <= 20; page++) {
        const data = await apiGet(`/api/products?limit=${pageSize}&page=${page}`)
        const list = Array.isArray(data) ? data : (data.items ?? [])
        let added = 0

        for (const raw of list) {
            if (!seen.has(raw.id)) {
                seen.add(raw.id)
                result.push(mapProduct(raw))
                added++
            }
        }

        if (list.length < pageSize || added === 0) break
    }

    return result.sort((a, b) => a.id - b.id)
}

function getAllProducts() {
    if (!allProductsPromise) {
        allProductsPromise = loadAllProducts().catch((error) => {
            allProductsPromise = null
            throw error
        })
    }
    return allProductsPromise
}

export async function getCategories() {
    const products = await getAllProducts()
    const ids = new Set(products.map((p) => p.categoryId))

    const known = CATEGORIES.filter((c) => ids.has(c.id))
    const unknown = [...ids]
        .filter((id) => !CATEGORIES.some((c) => c.id === id))
        .map((id) => ({ id, slug: `category-${id}`, name: `Категорія ${id}` }))

    return [...known, ...unknown]
}

export async function getBrands(categorySlug) {
    const products = await getAllProducts()
    const category = CATEGORIES.find((c) => c.slug === categorySlug)
    const list = category ? products.filter((p) => p.categoryId === category.id) : products

    return [...new Set(list.map((p) => p.brand))].sort()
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
    let result = [...(await getAllProducts())]

    if (category) {
        const c = CATEGORIES.find((item) => item.slug === category)
        result = c ? result.filter((p) => p.categoryId === c.id) : []
    }
    if (brand) {
        const brands = (Array.isArray(brand) ? brand : brand.split(',')).map((b) => b.toLowerCase())
        result = result.filter((p) => brands.includes(p.brand.toLowerCase()))
    }
    if (minPrice) result = result.filter((p) => p.price >= Number(minPrice))
    if (maxPrice) result = result.filter((p) => p.price <= Number(maxPrice))
    if (search) {
        const q = search.toLowerCase()
        result = result.filter((p) => p.name.toLowerCase().includes(q) || p.brand.toLowerCase().includes(q))
    }

    if (sort === 'price_asc') result.sort((a, b) => a.price - b.price)
    if (sort === 'price_desc') result.sort((a, b) => b.price - a.price)
    if (sort === 'rating') result.sort((a, b) => b.rating - a.rating)

    const total = result.length
    const start = (Number(page) - 1) * Number(limit)

    return {
        items: result.slice(start, start + Number(limit)),
        total,
        page: Number(page),
        limit: Number(limit),
        totalPages: Math.ceil(total / Number(limit)),
    }
}

export async function getProductBySlug(slug) {
    const raw = await apiGet(`/api/products/${encodeURIComponent(slug)}`)
    return mapProduct(raw)
}
