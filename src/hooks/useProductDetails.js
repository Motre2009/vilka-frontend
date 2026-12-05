import { useEffect, useState } from 'react'
import {
    getCategories,
    getProductById,
    getProducts,
} from '../api/products'

export function useProductDetails(id) {
    const [state, setState] = useState({
        product: null,
        categories: [],
        similar: [],
        error: null,
        key: null,
    })

    useEffect(() => {
        let active = true

        async function load() {
            try {
                const [product, categories] = await Promise.all([
                    getProductById(id),
                    getCategories(),
                ])

                const category = categories.find(
                    (item) => item.id === product.categoryId
                )

                let similar = []

                if (category) {
                    try {
                        const data = await getProducts({
                            category: category.slug,
                            limit: 5,
                        })
                        similar = data.items
                            .filter((item) => item.id !== product.id)
                            .slice(0, 4)
                    } catch {
                        similar = []
                    }
                }

                if (!active) return

                setState({
                    product,
                    categories,
                    similar,
                    error: null,
                    key: id,
                })
            } catch (error) {
                if (!active) return

                setState({
                    product: null,
                    categories: [],
                    similar: [],
                    error: error.message,
                    key: id,
                })
            }
        }

        load()

        return () => {
            active = false
        }
    }, [id])

    const isReady = state.key === id

    return {
        product: isReady ? state.product : null,
        categories: isReady ? state.categories : [],
        similar: isReady ? state.similar : [],
        loading: !isReady,
        error: isReady ? state.error : null,
    }
}
