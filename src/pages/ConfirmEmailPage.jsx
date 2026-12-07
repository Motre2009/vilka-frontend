import { useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { confirmEmail, resendConfirmation } from '../api/auth'
import Button from '../components/ui/Button'
import ErrorState from '../components/ui/ErrorState'
import Input from '../components/ui/Input'
import Spinner from '../components/ui/Spinner'
import { CheckIcon, PlugIcon } from '../components/ui/Icons'
import { validateEmail } from '../utils/validators'

export default function ConfirmEmailPage() {
    const [searchParams] = useSearchParams()
    const userId = searchParams.get('userId')
    const token = searchParams.get('token')

    const attemptKeyRef = useRef(null)
    const [runId, setRunId] = useState(0)
    const [state, setState] = useState({ status: 'loading', error: null })

    const [email, setEmail] = useState('')
    const [emailError, setEmailError] = useState('')
    const [resendStatus, setResendStatus] = useState('idle')
    const [resendMessage, setResendMessage] = useState('')

    useEffect(() => {
        if (!userId || !token) {
            attemptKeyRef.current = null
            return
        }

        const key = `${userId}|${token}|${runId}`
        if (attemptKeyRef.current === key) return
        attemptKeyRef.current = key

        confirmEmail(userId, token)
            .then(() => setState({ status: 'success', error: null }))
            .catch((error) => setState({ status: 'error', error }))
    }, [userId, token, runId])

    function retry() {
        setState({ status: 'loading', error: null })
        setRunId((value) => value + 1)
    }

    async function handleResend(event) {
        event.preventDefault()

        const nextError = validateEmail(email)
        setEmailError(nextError)
        if (nextError) return

        setResendStatus('sending')
        setResendMessage('')

        try {
            await resendConfirmation(email.trim())
            setResendStatus('sent')
            setResendMessage(
                'Якщо така пошта зареєстрована, ми надіслали лист.',
            )
        } catch (error) {
            setResendStatus('error')
            setResendMessage(
                error?.kind === 'rate_limit' || error?.kind === 'network'
                    ? error.message
                    : 'Не вдалося надіслати лист. Спробуйте пізніше.',
            )
        }
    }

    const invalidLink = !userId || !token

    if (!invalidLink && state.status === 'loading') {
        return (
            <div className="flex justify-center px-4 py-20">
                <Spinner size="lg" />
            </div>
        )
    }

    if (!invalidLink && state.status === 'success') {
        return (
            <div className="mx-auto w-full max-w-lg px-4 py-12 sm:px-6">
                <div className="rounded-3xl border border-line bg-white p-6 text-center shadow-soft sm:p-8">
                    <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-accent-soft text-ink">
                        <CheckIcon className="h-6 w-6" />
                    </span>
                    <h1 className="mt-4 text-2xl font-semibold text-ink">
                        Пошту підтверджено
                    </h1>
                    <p className="mt-2 text-sm text-muted">
                        Дякуємо! Тепер ви можете увійти у свій акаунт.
                    </p>
                    <Button to="/login" size="lg" className="mt-6 w-full">
                        Увійти
                    </Button>
                </div>
            </div>
        )
    }

    if (
        !invalidLink &&
        state.status === 'error' &&
        (state.error?.kind === 'network' || state.error?.kind === 'server')
    ) {
        return (
            <div className="mx-auto max-w-lg px-4 py-12 sm:px-6">
                <ErrorState error={state.error} onRetry={retry} />
            </div>
        )
    }

    return (
        <div className="mx-auto w-full max-w-lg px-4 py-12 sm:px-6">
            <div className="rounded-3xl border border-line bg-white p-6 shadow-soft sm:p-8">
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-sand text-muted">
                    <PlugIcon className="h-6 w-6" />
                </span>
                <h1 className="mt-4 text-2xl font-semibold text-ink">
                    Посилання недійсне або застаріле
                </h1>
                <p className="mt-2 text-sm text-muted">
                    Надішліть новий лист для підтвердження пошти.
                </p>

                <form onSubmit={handleResend} noValidate className="mt-6">
                    <Input
                        label="Email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        placeholder="you@example.com"
                        value={email}
                        onChange={(event) => {
                            setEmail(event.target.value)
                            if (emailError) setEmailError('')
                        }}
                        error={emailError}
                    />

                    <Button
                        type="submit"
                        className="mt-4 w-full"
                        disabled={resendStatus === 'sending'}
                    >
                        {resendStatus === 'sending'
                            ? 'Відправка...'
                            : 'Надіслати лист ще раз'}
                    </Button>
                </form>

                {resendMessage && (
                    <p
                        role={resendStatus === 'error' ? 'alert' : 'status'}
                        className={`mt-4 rounded-xl px-4 py-3 text-sm font-medium ${
                            resendStatus === 'error'
                                ? 'border border-danger/20 bg-danger/10 text-danger'
                                : 'border border-ok/20 bg-ok/10 text-ok'
                        }`}
                    >
                        {resendMessage}
                    </p>
                )}

                <p className="mt-6 text-center text-sm text-muted">
                    <Link
                        to="/login"
                        className="font-semibold text-ink underline decoration-accent underline-offset-4 motion-safe:transition-colors hover:decoration-2"
                    >
                        Повернутися до входу
                    </Link>
                </p>
            </div>
        </div>
    )
}
