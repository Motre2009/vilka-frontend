import { useEffect, useState } from 'react'
import { getCategories, getProductBySlug, getProducts } from '../api/products'

export function useProductDetails(slug) {
    const [state, setState] = useState({
        product: null,
        categories: [],
        similar: [],
        error: null,
        key: null,
    })
    const [reload, setReload] = useState(0)

    const currentKey = `${slug}|${reload}`

    useEffect(() => {
        let active = true
        const key = `${slug}|${reload}`

        async function load() {
            try {
                const [product, categories] = await Promise.all([getProductBySlug(slug), getCategories()])

                const category = categories.find((c) => c.id === product.categoryId)

                let similar = []
                if (category) {
                    try {
                        const data = await getProducts({ category: category.slug, limit: 5 })
                        similar = data.items.filter((item) => item.id !== product.id).slice(0, 4)
                    } catch {
                        similar = []
                    }
                }

                if (!active) return
                setState({ product, categories, similar, error: null, key })
            } catch (error) {
                if (!active) return
                setState({ product: null, categories: [], similar: [], error, key })
            }
        }

        load()

        return () => {
            active = false
        }
    }, [slug, reload])

    const isReady = state.key === currentKey

    return {
        product: isReady ? state.product : null,
        categories: isReady ? state.categories : [],
        similar: isReady ? state.similar : [],
        loading: !isReady,
        error: isReady ? state.error : null,
        retry: () => setReload((n) => n + 1),
    }
}
