import { useEffect, useState } from 'react'
import { getProducts } from '../api/products'

function buildKey(values) {
    return [
        values.category ?? '',
        values.brand ?? '',
        values.minPrice ?? '',
        values.maxPrice ?? '',
        values.search ?? '',
        values.sort ?? 'default',
        values.page ?? 1,
        values.limit ?? 6,
    ].join('|')
}

export function useProducts({
    category,
    brand,
    minPrice,
    maxPrice,
    search,
    sort = 'default',
    page = 1,
    limit = 6,
} = {}) {
    const [state, setState] = useState({ data: null, error: null, key: null })

    const currentKey = buildKey({
        category,
        brand,
        minPrice,
        maxPrice,
        search,
        sort,
        page,
        limit,
    })

    useEffect(() => {
        let active = true
        const key = buildKey({
            category,
            brand,
            minPrice,
            maxPrice,
            search,
            sort,
            page,
            limit,
        })

        const options = { sort, page, limit }

        if (category) options.category = category
        if (brand) options.brand = brand
        if (minPrice !== '' && minPrice != null) options.minPrice = minPrice
        if (maxPrice !== '' && maxPrice != null) options.maxPrice = maxPrice
        if (search) options.search = search

        getProducts(options)
            .then((data) => {
                if (active) setState({ data, error: null, key })
            })
            .catch((error) => {
                if (active) setState({ data: null, error: error.message, key })
            })

        return () => {
            active = false
        }
    }, [category, brand, minPrice, maxPrice, search, sort, page, limit])

    const isReady = state.key === currentKey

    return {
        items: isReady && state.data ? state.data.items : [],
        total: isReady && state.data ? state.data.total : 0,
        totalPages: isReady && state.data ? state.data.totalPages : 0,
        loading: !isReady,
        error: isReady ? state.error : null,
    }
}
