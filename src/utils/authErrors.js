import { ApiError } from '../api/client'

const CODE_MESSAGES = {
    duplicateusername: 'Користувач із такою поштою вже існує',
    duplicateemail: 'Користувач із такою поштою вже існує',
    passwordtooshort: 'Пароль має містити щонайменше 8 символів',
    passwordrequiresdigit: 'Пароль має містити хоча б одну цифру',
    passwordrequiresupper: 'Пароль має містити хоча б одну велику літеру',
    passwordrequireslower: 'Пароль має містити хоча б одну малу літеру',
}

const EMAIL_KEYS = new Set(['duplicateusername', 'duplicateemail', 'email'])
const PASSWORD_KEYS = new Set([
    'passwordtooshort',
    'passwordrequiresdigit',
    'passwordrequiresupper',
    'passwordrequireslower',
    'password',
])

function firstMessage(value) {
    if (Array.isArray(value)) return value[0] ?? ''
    if (typeof value === 'string') return value
    return ''
}

export function mapAuthError(error) {
    const fieldErrors = { email: '', password: '', fullName: '' }

    if (!(error instanceof ApiError)) {
        return { fieldErrors, formError: 'Щось пішло не так. Спробуйте ще раз.' }
    }

    if (error.kind === 'validation') {
        let unmatched = ''

        for (const [key, value] of Object.entries(error.fieldErrors ?? {})) {
            const message = firstMessage(value)
            if (!message) continue

            const normalized = key.toLowerCase()
            const codeMessage = CODE_MESSAGES[normalized]

            if (EMAIL_KEYS.has(normalized)) {
                if (!fieldErrors.email) fieldErrors.email = codeMessage ?? message
            } else if (PASSWORD_KEYS.has(normalized)) {
                const text = codeMessage ?? message
                fieldErrors.password = fieldErrors.password
                    ? `${fieldErrors.password} ${text}`
                    : text
            } else if (normalized === 'fullname' || normalized === 'name') {
                if (!fieldErrors.fullName) fieldErrors.fullName = message
            } else if (!unmatched) {
                unmatched = codeMessage ?? message
            }
        }

        const hasFieldError = Object.values(fieldErrors).some(Boolean)

        return {
            fieldErrors,
            formError: hasFieldError ? '' : unmatched || 'Перевірте введені дані.',
        }
    }

    if (error.kind === 'unauthorized') {
        return {
            fieldErrors,
            formError: 'Невірна пошта або пароль, або акаунт тимчасово заблоковано',
        }
    }

    return {
        fieldErrors,
        formError: error.message || 'Не вдалося виконати дію. Спробуйте ще раз.',
    }
}
