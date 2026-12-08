import { apiGet, apiSend } from './client'

function itemPath(productId) {
    return `/api/cart/items/${encodeURIComponent(productId)}`
}

export function fetchCart() {
    return apiGet('/api/cart')
}

export function addCartItem(productId, quantity) {
    return apiSend('POST', '/api/cart/items', { productId, quantity })
}

export function updateCartItem(productId, quantity) {
    return apiSend('PUT', itemPath(productId), { quantity })
}

export function removeCartItem(productId) {
    return apiSend('DELETE', itemPath(productId))
}

export function clearServerCart() {
    return apiSend('DELETE', '/api/cart')
}
