import { useEffect, useReducer } from 'react'
import { CartContext } from './cartContext'

const STORAGE_KEY = 'vilka-cart'
const MIN_QUANTITY = 1
const MAX_QUANTITY = 10

function clampQuantity(value) {
    return Math.min(MAX_QUANTITY, Math.max(MIN_QUANTITY, value))
}

function loadCart() {
    try {
        const stored = window.localStorage.getItem(STORAGE_KEY)
        if (!stored) return []
        const parsed = JSON.parse(stored)
        return Array.isArray(parsed) ? parsed : []
    } catch {
        return []
    }
}

function cartReducer(items, action) {
    switch (action.type) {
        case 'add': {
            const { product } = action
            const existing = items.find((item) => item.id === product.id)

            if (existing) {
                return items.map((item) =>
                    item.id === product.id
                        ? {
                              ...item,
                              quantity: clampQuantity(item.quantity + 1),
                          }
                        : item
                )
            }

            return [
                ...items,
                {
                    id: product.id,
                    slug: product.slug,
                    name: product.name,
                    brand: product.brand,
                    price: product.price,
                    image: product.images?.[0] ?? '',
                    quantity: MIN_QUANTITY,
                },
            ]
        }
        case 'setQuantity':
            return items.map((item) =>
                item.id === action.id
                    ? { ...item, quantity: clampQuantity(action.quantity) }
                    : item
            )
        case 'remove':
            return items.filter((item) => item.id !== action.id)
        case 'clear':
            return []
        default:
            return items
    }
}

export default function CartProvider({ children }) {
    const [items, dispatch] = useReducer(cartReducer, undefined, loadCart)

    useEffect(() => {
        try {
            window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
        } catch {
            // localStorage may be unavailable; cart still works in memory
        }
    }, [items])

    const totalCount = items.reduce((sum, item) => sum + item.quantity, 0)
    const totalPrice = items.reduce(
        (sum, item) => sum + item.price * item.quantity,
        0
    )

    const value = {
        items,
        totalCount,
        totalPrice,
        addItem: (product) => dispatch({ type: 'add', product }),
        setQuantity: (id, quantity) =>
            dispatch({ type: 'setQuantity', id, quantity }),
        removeItem: (id) => dispatch({ type: 'remove', id }),
        clearCart: () => dispatch({ type: 'clear' }),
        getQuantity: (id) =>
            items.find((item) => item.id === id)?.quantity ?? 0,
    }

    return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}
