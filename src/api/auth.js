const delay = (ms = 500) => new Promise((resolve) => setTimeout(resolve, ms))

function createToken(prefix) {
    return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
}

export async function login(email, password) {
    await delay()

    return {
        user: { name: email.split('@')[0], email },
        token: createToken(`login-${password.length}`),
    }
}

export async function register({ name, email, password }) {
    await delay()

    return {
        user: { id: Date.now(), name, email },
        token: createToken(`register-${password.length}`),
    }
}
