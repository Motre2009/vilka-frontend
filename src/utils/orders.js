import { getDeliveryCost } from './checkout'

const dateFormatter = new Intl.DateTimeFormat('uk-UA', {
    dateStyle: 'medium',
    timeStyle: 'short',
})

export function isOrderNotFound(error) {
    return (
        error?.kind === 'not_found' ||
        (error?.kind === 'client' && error?.status === 403)
    )
}

export function formatOrderNumber(id) {
    const value = String(id ?? '').slice(0, 8).toUpperCase()
    return value || '—'
}

export function formatOrderDate(value) {
    const date = new Date(value)
    if (Number.isNaN(date.getTime())) return '—'
    return dateFormatter.format(date)
}

export function countOrderItems(order) {
    return (order?.items ?? []).reduce(
        (sum, item) => sum + (Number(item.quantity) || 0),
        0,
    )
}

export function getOrderTotals(order, meta) {
    const goodsTotal = Number(order?.total) || 0
    const deliveryCost = meta?.delivery ? getDeliveryCost(goodsTotal) : 0

    return {
        goodsTotal,
        deliveryCost,
        total: goodsTotal + deliveryCost,
    }
}
