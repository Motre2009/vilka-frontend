import { products } from '../mocks/products'
import { categories } from '../mocks/categories'

const delay = (ms = 300) => new Promise((resolve) => setTimeout(resolve, ms))

export async function getCategories() {
    await delay()
    return categories
}

export async function getBrands(categorySlug) {
    await delay()
    const category = categories.find((c) => c.slug === categorySlug)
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
    await delay()

    let result = [...products]

    if (category) {
        const c = categories.find((item) => item.slug === category)
        result = c ? result.filter((p) => p.categoryId === c.id) : []
    }
    if (brand) {
        const brands = Array.isArray(brand) ? brand : brand.split(',')
        result = result.filter((p) => brands.includes(p.brand))
    }
    if (minPrice) result = result.filter((p) => p.price >= Number(minPrice))
    if (maxPrice) result = result.filter((p) => p.price <= Number(maxPrice))
    if (search) {
        const q = search.toLowerCase()
        result = result.filter((p) => p.name.toLowerCase().includes(q))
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

export async function getProductById(id) {
    await delay()
    const product = products.find((p) => p.id === Number(id))
    if (!product) throw new Error('Товар не знайдено')
    return product
}
