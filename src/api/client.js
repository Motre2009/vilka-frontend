export class ApiError extends Error {
    constructor(kind, message, status = 0) {
        super(message)
        this.name = 'ApiError'
        this.kind = kind
        this.status = status
    }
}

const BASE_URL = import.meta.env.VITE_API_URL ?? ''
const TIMEOUT_MS = 10000

export async function apiGet(path) {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS)

    let response
    try {
        response = await fetch(`${BASE_URL}${path}`, {
            credentials: 'include',
            headers: { Accept: 'application/json' },
            signal: controller.signal,
        })
    } catch {
        throw new ApiError('network', "Не вдалося з'єднатися із сервером. Перевірте інтернет і спробуйте ще раз.")
    } finally {
        clearTimeout(timer)
    }

    if (response.status === 404) {
        throw new ApiError('not_found', 'Не знайдено.', 404)
    }
    if (response.status >= 500) {
        throw new ApiError('server', 'Сервер тимчасово недоступний. Спробуйте пізніше.', response.status)
    }
    if (!response.ok) {
        throw new ApiError('client', 'Некоректний запит.', response.status)
    }

    try {
        return await response.json()
    } catch {
        throw new ApiError('server', 'Сервер повернув некоректну відповідь.', response.status)
    }
}
