export function formatCardNumber(value) {
    const digits = String(value ?? '').replace(/\D/g, '').slice(0, 16)
    return digits.replace(/(\d{4})(?=\d)/g, '$1 ')
}

export function luhnCheck(value) {
    const digits = String(value ?? '').replace(/\D/g, '')
    if (!digits) return false

    let sum = 0
    let double = false

    for (let index = digits.length - 1; index >= 0; index -= 1) {
        let digit = Number(digits[index])
        if (double) {
            digit *= 2
            if (digit > 9) digit -= 9
        }
        sum += digit
        double = !double
    }

    return sum % 10 === 0
}

export function validateCardNumber(value) {
    const digits = String(value ?? '').replace(/\D/g, '')
    if (!digits) return 'Введіть номер картки'
    if (digits.length !== 16) return 'Номер картки має містити 16 цифр'
    if (!luhnCheck(digits)) return 'Некоректний номер картки'
    return ''
}

export function formatExpiry(value) {
    const digits = String(value ?? '').replace(/\D/g, '').slice(0, 4)
    if (digits.length <= 2) return digits
    return `${digits.slice(0, 2)}/${digits.slice(2)}`
}

export function validateExpiry(value) {
    const match = /^(\d{2})\/(\d{2})$/.exec(String(value ?? ''))
    if (!match) return 'Введіть термін у форматі MM/YY'

    const month = Number(match[1])
    const year = 2000 + Number(match[2])
    if (month < 1 || month > 12) return 'Некоректний місяць'

    const now = new Date()
    const expired =
        year < now.getFullYear() ||
        (year === now.getFullYear() && month < now.getMonth() + 1)

    return expired ? 'Термін дії картки минув' : ''
}

export function validateCvv(value) {
    if (!/^\d{3}$/.test(String(value ?? ''))) {
        return 'CVV має містити 3 цифри'
    }
    return ''
}
