export class ApiError extends Error {
    constructor(kind, message, status = 0, fieldErrors = null) {
        super(message)
        this.name = 'ApiError'
        this.kind = kind
        this.status = status
        this.fieldErrors = fieldErrors
    }
}

const BASE_URL = import.meta.env.VITE_API_URL ?? ''
const TIMEOUT_MS = 10000
const AUTH_PATH_PREFIX = '/api/auth/'

async function readBody(response, { strict = false } = {}) {
    if (response.status === 204) return null

    const text = await response.text()
    if (!text) return null

    try {
        return JSON.parse(text)
    } catch {
        if (strict) {
            throw new ApiError('server', 'Сервер повернув некоректну відповідь.', response.status)
        }
        return null
    }
}

async function performRequest(method, path, body) {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS)
    const headers = { Accept: 'application/json' }
    const options = {
        method,
        credentials: 'include',
        headers,
        signal: controller.signal,
    }

    if (body !== undefined) {
        headers['Content-Type'] = 'application/json'
        options.body = JSON.stringify(body)
    }

    let response
    try {
        response = await fetch(`${BASE_URL}${path}`, options)
    } catch {
        throw new ApiError('network', "Не вдалося з'єднатися із сервером. Перевірте інтернет і спробуйте ще раз.")
    } finally {
        clearTimeout(timer)
    }

    if (response.status === 400) {
        const data = await readBody(response)
        throw new ApiError('validation', 'Некоректні дані.', 400, data?.errors ?? {})
    }
    if (response.status === 401) {
        throw new ApiError('unauthorized', 'Потрібен вхід.', 401)
    }
    if (response.status === 404) {
        throw new ApiError('not_found', 'Не знайдено.', 404)
    }
    if (response.status === 429) {
        throw new ApiError('rate_limit', 'Забагато спроб. Зачекайте хвилину.', 429)
    }
    if (response.status >= 500) {
        throw new ApiError('server', 'Сервер тимчасово недоступний. Спробуйте пізніше.', response.status)
    }
    if (!response.ok) {
        throw new ApiError('client', 'Некоректний запит.', response.status)
    }

    return readBody(response, { strict: true })
}

let refreshPromise = null

function refreshSession() {
    if (!refreshPromise) {
        refreshPromise = performRequest('POST', '/api/auth/refresh').finally(() => {
            refreshPromise = null
        })
    }

    return refreshPromise
}

async function request(method, path, body) {
    try {
        return await performRequest(method, path, body)
    } catch (error) {
        const shouldRefresh =
            error instanceof ApiError &&
            error.kind === 'unauthorized' &&
            !path.startsWith(AUTH_PATH_PREFIX)

        if (!shouldRefresh) throw error

        try {
            await refreshSession()
        } catch {
            throw error
        }

        return performRequest(method, path, body)
    }
}

export function apiGet(path) {
    return request('GET', path)
}

export function apiSend(method, path, body) {
    return request(method, path, body)
}
