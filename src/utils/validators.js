const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function validateName(value) {
    if (!value.trim()) return "Введіть ім'я"
    return ''
}

export function validateEmail(value) {
    const email = value.trim()
    if (!email) return 'Введіть email'
    if (!EMAIL_REGEX.test(email)) return 'Некоректний email'
    return ''
}

export function validatePassword(value) {
    if (!value) return 'Введіть пароль'
    if (value.length < 8) return 'Пароль має містити щонайменше 8 символів'
    return ''
}

export function validatePasswordConfirmation(password, confirmation) {
    if (!confirmation) return 'Підтвердіть пароль'
    if (password !== confirmation) return 'Паролі не збігаються'
    return ''
}
