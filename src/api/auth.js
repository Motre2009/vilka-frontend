const delay = (ms = 500) => new Promise((resolve) => setTimeout(resolve, ms))

function createToken() {
    return `mock-token-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
}

export async function login(email, password) {
    await delay()
    if (!password) throw new Error('Введіть пароль')
    return {
        user: { id: 1, name: email.split('@')[0], email },
        token: createToken(),
    }
}

export async function register({ name, email }) {
    await delay()
    return { user: { id: Date.now(), name, email }, token: createToken() }
}
