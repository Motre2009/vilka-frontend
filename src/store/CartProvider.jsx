import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
    addCartItem,
    clearServerCart,
    fetchCart,
    removeCartItem,
    updateCartItem,
} from '../api/cart'
import { useAuth } from '../hooks/useAuth'
import { CartContext } from './cartContext'

const STORAGE_KEY = 'vilka-cart'
const MIN_QUANTITY = 1
const MAX_QUANTITY = 10
const DEFAULT_ERROR = 'Не вдалося оновити кошик. Спробуйте ще раз.'

function normalizeMax(value, fallback = MAX_QUANTITY) {
    const numeric = Number(value)
    if (!Number.isFinite(numeric)) return fallback
    return Math.min(MAX_QUANTITY, Math.max(0, Math.trunc(numeric)))
}

function clampQuantity(value, max = MAX_QUANTITY) {
    const numeric = Number(value)
    const safeValue = Number.isFinite(numeric) ? Math.trunc(numeric) : MIN_QUANTITY
    const upper = Math.max(MIN_QUANTITY, Math.min(MAX_QUANTITY, normalizeMax(max)))
    return Math.min(upper, Math.max(MIN_QUANTITY, safeValue))
}

function saveCart(items) {
    try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
    } catch {
        return
    }
}

function clearSavedCart() {
    try {
        window.localStorage.removeItem(STORAGE_KEY)
    } catch {
        return
    }
}

function normalizeGuestItem(item) {
    const maxQuantity = normalizeMax(item?.maxQuantity, MAX_QUANTITY)
    return {
        id: Number(item?.id),
        slug: item?.slug ?? '',
        name: item?.name ?? '',
        brand: item?.brand ?? '',
        price: Number(item?.price),
        image: item?.image ?? '',
        quantity: clampQuantity(item?.quantity, maxQuantity),
        maxQuantity,
    }
}

function loadCart() {
    try {
        const stored = window.localStorage.getItem(STORAGE_KEY)
        if (!stored) return []
        const parsed = JSON.parse(stored)
        if (!Array.isArray(parsed)) return []
        return parsed
            .map(normalizeGuestItem)
            .filter((item) => Number.isFinite(item.id))
    } catch {
        return []
    }
}

function createGuestItem(product, quantity) {
    const maxQuantity = normalizeMax(product?.stockQuantity, MAX_QUANTITY)
    return {
        id: Number(product.id),
        slug: product.slug,
        name: product.name,
        brand: product.brand ?? '',
        price: Number(product.price),
        image: product.images?.[0] ?? '',
        quantity: clampQuantity(quantity, maxQuantity),
        maxQuantity,
    }
}

function normalizeServerItem(item) {
    const maxQuantity = normalizeMax(item?.availableStock, MAX_QUANTITY)
    return {
        id: Number(item?.productId),
        slug: item?.slug ?? '',
        name: item?.name ?? '',
        brand: item?.brand ?? '',
        price: Number(item?.unitPrice),
        image: item?.imageUrl ?? '',
        quantity: clampQuantity(item?.quantity, maxQuantity),
        maxQuantity,
    }
}

function normalizeServerCart(data) {
    const list = Array.isArray(data) ? data : Array.isArray(data?.items) ? data.items : []
    return list.map(normalizeServerItem).filter((item) => Number.isFinite(item.id))
}

function getCartError(error) {
    if (error?.kind === 'validation') {
        return 'Недостатньо товару на складі. Зменште кількість і спробуйте ще раз.'
    }
    if (error?.kind === 'unauthorized') {
        return 'Сесія завершилася. Увійдіть, щоб продовжити.'
    }
    return error?.message || DEFAULT_ERROR
}

export default function CartProvider({ children }) {
    const { status: authStatus } = useAuth()
    const [items, setItems] = useState(loadCart)
    const [status, setStatus] = useState('idle')
    const [error, setError] = useState('')
    const [ready, setReady] = useState(false)
    const itemsRef = useRef(items)
    const syncingRef = useRef(false)
    const authStatusRef = useRef(authStatus)
    const prevAuthStatusRef = useRef(authStatus)

    const commitItems = useCallback((nextItems, persist = false) => {
        itemsRef.current = nextItems
        setItems(nextItems)
        if (persist) saveCart(nextItems)
    }, [])

    const clearError = useCallback(() => setError(''), [])

    const replaceFromServer = useCallback(
        (data) => {
            commitItems(normalizeServerCart(data))
        },
        [commitItems],
    )

    const runServerAction = useCallback(
        async (request) => {
            if (syncingRef.current || authStatusRef.current !== 'authenticated') {
                return false
            }

            syncingRef.current = true
            setStatus('syncing')
            setError('')

            try {
                let data = await request()
                if (data == null) data = await fetchCart()
                if (authStatusRef.current !== 'authenticated') return false
                replaceFromServer(data)
                return true
            } catch (requestError) {
                if (authStatusRef.current === 'authenticated') {
                    setError(getCartError(requestError))
                }
                return false
            } finally {
                syncingRef.current = false
                setStatus('idle')
            }
        },
        [replaceFromServer],
    )

    const refreshCart = useCallback(async () => {
        if (authStatusRef.current === 'authenticated') {
            return runServerAction(() => fetchCart())
        }

        commitItems(loadCart())
        return true
    }, [commitItems, runServerAction])

    const addItem = useCallback(
        async (product, quantity = MIN_QUANTITY) => {
            if (!product?.id) return false

            if (authStatusRef.current === 'authenticated') {
                const maxQuantity = normalizeMax(product.stockQuantity, MAX_QUANTITY)
                return runServerAction(() =>
                    addCartItem(product.id, clampQuantity(quantity, maxQuantity)),
                )
            }

            const productId = Number(product.id)
            const current = itemsRef.current
            const existing = current.find((item) => item.id === productId)
            const maxQuantity = normalizeMax(product.stockQuantity, MAX_QUANTITY)
            const amount = Math.max(MIN_QUANTITY, Number(quantity) || MIN_QUANTITY)

            const next = existing
                ? current.map((item) =>
                      item.id === productId
                          ? {
                                ...item,
                                maxQuantity,
                                quantity: clampQuantity(item.quantity + amount, maxQuantity),
                            }
                          : item,
                  )
                : [...current, createGuestItem(product, amount)]

            commitItems(next, true)
            setError('')
            return true
        },
        [commitItems, runServerAction],
    )

    const setQuantity = useCallback(
        async (id, quantity) => {
            const productId = Number(id)
            const current = itemsRef.current
            const existing = current.find((item) => item.id === productId)
            if (!existing) return false

            const nextQuantity = clampQuantity(quantity, existing.maxQuantity)
            if (nextQuantity === existing.quantity) return true

            if (authStatusRef.current === 'authenticated') {
                return runServerAction(() => updateCartItem(productId, nextQuantity))
            }

            commitItems(
                current.map((item) =>
                    item.id === productId ? { ...item, quantity: nextQuantity } : item,
                ),
                true,
            )
            setError('')
            return true
        },
        [commitItems, runServerAction],
    )

    const removeItem = useCallback(
        async (id) => {
            const productId = Number(id)

            if (authStatusRef.current === 'authenticated') {
                return runServerAction(() => removeCartItem(productId))
            }

            commitItems(
                itemsRef.current.filter((item) => item.id !== productId),
                true,
            )
            setError('')
            return true
        },
        [commitItems, runServerAction],
    )

    const clearCart = useCallback(async () => {
        if (authStatusRef.current === 'authenticated') {
            return runServerAction(() => clearServerCart())
        }

        commitItems([], true)
        setError('')
        return true
    }, [commitItems, runServerAction])

    useEffect(() => {
        const previousStatus = prevAuthStatusRef.current
        prevAuthStatusRef.current = authStatus
        authStatusRef.current = authStatus

        if (authStatus === 'authenticated') {
            let active = true

            async function syncAuthenticatedCart() {
                setReady(false)
                syncingRef.current = true
                setStatus('syncing')
                setError('')

                const guestItems = itemsRef.current

                try {
                    for (const item of guestItems) {
                        try {
                            await addCartItem(item.id, item.quantity)
                        } catch {
                            continue
                        }
                    }

                    clearSavedCart()

                    const data = await fetchCart()
                    if (!active) return
                    replaceFromServer(data)
                } catch (syncError) {
                    if (active) setError(getCartError(syncError))
                } finally {
                    if (active) {
                        syncingRef.current = false
                        setStatus('idle')
                        setReady(true)
                    }
                }
            }

            syncAuthenticatedCart()

            return () => {
                active = false
            }
        }

        if (authStatus === 'guest') {
            function applyGuestCart() {
                if (previousStatus === 'authenticated') {
                    clearSavedCart()
                    commitItems([])
                    setError('')
                    syncingRef.current = false
                }
                setStatus('idle')
                setReady(true)
            }

            applyGuestCart()
        }

        return undefined
    }, [authStatus, commitItems, replaceFromServer])

    const totalCount = items.reduce((sum, item) => sum + item.quantity, 0)
    const totalPrice = items.reduce((sum, item) => sum + item.price * item.quantity, 0)

    const value = useMemo(
        () => ({
            items,
            totalCount,
            totalPrice,
            status,
            error,
            ready,
            addItem,
            setQuantity,
            removeItem,
            clearCart,
            refreshCart,
            clearError,
            getQuantity: (id) => items.find((item) => item.id === Number(id))?.quantity ?? 0,
        }),
        [
            items,
            totalCount,
            totalPrice,
            status,
            error,
            ready,
            addItem,
            setQuantity,
            removeItem,
            clearCart,
            refreshCart,
            clearError,
        ],
    )

    return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}
