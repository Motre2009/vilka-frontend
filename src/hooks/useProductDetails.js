import { useEffect, useState } from 'react'
import { getCategories, getProductById } from '../api/products'

export function useProductDetails(id) {
    const [state, setState] = useState({
        product: null,
        categories: [],
        error: null,
        key: null,
    })

    useEffect(() => {
        let active = true

        Promise.all([getProductById(id), getCategories()])
            .then(([product, categories]) => {
                if (!active) return
                setState({ product, categories, error: null, key: id })
            })
            .catch((error) => {
                if (!active) return
                setState({
                    product: null,
                    categories: [],
                    error: error.message,
                    key: id,
                })
            })

        return () => {
            active = false
        }
    }, [id])

    const isReady = state.key === id

    return {
        product: isReady ? state.product : null,
        categories: isReady ? state.categories : [],
        loading: !isReady,
        error: isReady ? state.error : null,
    }
}
