import { apiGet, apiSend } from './client'

function mapReview(raw) {
    return {
        id: Number(raw.id),
        userName: raw.userName ?? 'Користувач',
        rating: Number(raw.rating) || 0,
        text: raw.text ?? '',
        createdAt: raw.createdAt ?? '',
    }
}

export async function getReviews(slug) {
    const data = await apiGet(`/api/products/${encodeURIComponent(slug)}/reviews`)
    return Array.isArray(data) ? data.map(mapReview) : []
}

export async function addReview(productId, { rating, text }) {
    const payload = { rating }
    const trimmed = text?.trim()

    if (trimmed) payload.text = trimmed

    return apiSend('POST', `/api/products/${encodeURIComponent(productId)}/reviews`, payload)
}
