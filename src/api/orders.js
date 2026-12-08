import { apiGet, apiSend } from './client'

function orderPath(id) {
    return `/api/orders/${encodeURIComponent(id)}`
}

export function checkout() {
    return apiSend('POST', '/api/orders/checkout')
}

export function confirmPayment(id) {
    return apiSend('POST', `${orderPath(id)}/payment/confirm`)
}

export async function getOrders() {
    const data = await apiGet('/api/orders')
    return Array.isArray(data) ? data : Array.isArray(data?.items) ? data.items : []
}

export function getOrder(id) {
    return apiGet(orderPath(id))
}
