import { apiGet, apiSend } from './client'

export async function getCurrentUser() {
    try {
        return await apiGet('/api/auth/me')
    } catch (error) {
        if (error?.kind !== 'unauthorized') throw error
    }

    try {
        await apiSend('POST', '/api/auth/refresh')
        return await apiGet('/api/auth/me')
    } catch (error) {
        if (error?.kind === 'unauthorized') return null
        throw error
    }
}

export async function login(email, password) {
    await apiSend('POST', '/api/auth/login', { email, password })
    return getCurrentUser()
}

export async function register({ fullName, email, password }) {
    await apiSend('POST', '/api/auth/register', { fullName, email, password })
    return login(email, password)
}

export function logout() {
    return apiSend('POST', '/api/auth/logout')
}

export function confirmEmail(userId, token) {
    return apiSend('POST', '/api/auth/confirm-email', { userId, token })
}

export function resendConfirmation(email) {
    return apiSend('POST', '/api/auth/resend-confirmation', { email })
}

export function forgotPassword(email) {
    return apiSend('POST', '/api/auth/forgot-password', { email })
}

export function resetPassword({ email, token, newPassword }) {
    return apiSend('POST', '/api/auth/reset-password', { email, token, newPassword })
}
