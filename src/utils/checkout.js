export const FREE_DELIVERY_FROM = 2000
export const DELIVERY_PRICE = 100

export const DELIVERY_METHODS = {
    NOVA_POSHTA: 'nova-poshta',
    COURIER: 'courier',
}

export const DELIVERY_LABELS = {
    [DELIVERY_METHODS.NOVA_POSHTA]: 'Нова пошта (відділення)',
    [DELIVERY_METHODS.COURIER]: 'Кур’єр',
}

export const PAYMENT_METHODS = {
    CARD: 'card',
    CASH: 'cash',
}

const ORDER_META_PREFIX = 'vilka-order-meta:'

export function getDeliveryCost(goodsTotal) {
    return Number(goodsTotal) >= FREE_DELIVERY_FROM ? 0 : DELIVERY_PRICE
}

export function normalizePhone(value) {
    const digits = String(value ?? '').replace(/\D/g, '')
    if (!digits) return ''

    if (digits.startsWith('380') && digits.length === 12) return `+${digits}`
    if (digits.startsWith('0') && digits.length === 10) return `+38${digits}`
    if (digits.length === 9) return `+380${digits}`

    return String(value).trim()
}

export function validatePhone(value) {
    const normalized = normalizePhone(value)
    if (!normalized) return 'Введіть номер телефону'
    if (!/^\+380\d{9}$/.test(normalized)) {
        return 'Введіть номер у форматі +380XXXXXXXXX'
    }
    return ''
}

export function saveOrderMeta(orderId, meta) {
    try {
        window.localStorage.setItem(
            `${ORDER_META_PREFIX}${orderId}`,
            JSON.stringify(meta),
        )
    } catch {
        return
    }
}

export function loadOrderMeta(orderId) {
    try {
        const raw = window.localStorage.getItem(`${ORDER_META_PREFIX}${orderId}`)
        if (!raw) return null
        const parsed = JSON.parse(raw)
        return parsed && typeof parsed === 'object' ? parsed : null
    } catch {
        return null
    }
}

export function mapCheckoutError(error) {
    const messages = Object.values(error?.fieldErrors ?? {})
        .flatMap((value) => (Array.isArray(value) ? value : [value]))
        .filter(Boolean)
    const text = messages.join(' ')

    if (error?.kind === 'validation') {
        if (/stock|залиш/i.test(text)) {
            return 'На складі недостатньо одного або кількох товарів. Оновіть кошик і спробуйте ще раз.'
        }
        return 'Не вдалося оформити замовлення. Перевірте дані й спробуйте ще раз.'
    }

    if (error?.kind === 'unauthorized') {
        return 'Сесія завершилася. Увійдіть знову, щоб оформити замовлення.'
    }

    if (error?.kind === 'rate_limit') {
        return 'Забагато спроб. Зачекайте хвилину.'
    }

    return error?.message || 'Не вдалося оформити замовлення. Спробуйте ще раз.'
}
