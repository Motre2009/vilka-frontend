import { useEffect, useId, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { getReviews, addReview } from '../../api/reviews'
import { useAuth } from '../../hooks/useAuth'
import { formatReviewCount } from '../../utils/formatReviewCount'
import Button from '../ui/Button'
import ErrorState from '../ui/ErrorState'
import { StarIcon } from '../ui/Icons'
import Skeleton from '../ui/Skeleton'

const STAR_VALUES = [1, 2, 3, 4, 5]
const MAX_TEXT_LENGTH = 2000
const DATE_FORMATTER = new Intl.DateTimeFormat('uk-UA', { dateStyle: 'long' })
const RATING_FORMATTER = new Intl.NumberFormat('uk-UA', {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
})

function formatDate(value) {
    if (!value) return ''

    const date = new Date(value)
    return Number.isNaN(date.getTime()) ? '' : DATE_FORMATTER.format(date)
}

function formatRating(value) {
    const number = Number(value)
    return Number.isFinite(number) ? RATING_FORMATTER.format(number) : '0,0'
}

function Stars({ value }) {
    const rounded = Math.round(Number(value) || 0)

    return (
        <span className="inline-flex items-center gap-0.5" aria-hidden="true">
            {STAR_VALUES.map((star) => (
                <StarIcon
                    key={star}
                    className={`h-4 w-4 ${
                        star <= rounded ? 'fill-accent text-accent' : 'text-line'
                    }`}
                />
            ))}
        </span>
    )
}

function RatingSummary({ average, total, distribution, hasReviews }) {
    return (
        <div className="rounded-2xl border border-line bg-white p-5 sm:p-6">
            <div className="grid gap-6 lg:grid-cols-[minmax(0,220px)_1fr] lg:gap-10">
                <div className="flex items-center gap-4 lg:flex-col lg:items-start">
                    <p className="font-display text-4xl font-semibold text-ink">
                        <span className="sr-only">Середня оцінка </span>
                        {formatRating(average)}
                        <span className="sr-only"> з 5</span>
                    </p>
                    <div>
                        <Stars value={average} />
                        <p className="mt-1 text-sm text-muted">{formatReviewCount(total)}</p>
                    </div>
                </div>

                <div className="space-y-2">
                    {hasReviews ? (
                        distribution.map(({ rating, count, percent }) => (
                            <div key={rating} className="flex items-center gap-3 text-sm">
                                <span className="w-10 shrink-0 text-muted">{rating}</span>
                                <div
                                    className="h-2 flex-1 overflow-hidden rounded-full bg-sand"
                                    aria-hidden="true"
                                >
                                    <div
                                        className="h-full rounded-full bg-accent"
                                        style={{ width: `${percent}%` }}
                                    />
                                </div>
                                <span className="w-8 shrink-0 text-right text-muted">
                                    {count}
                                </span>
                            </div>
                        ))
                    ) : (
                        <p className="text-sm text-muted">
                            {total > 0
                                ? 'Оцінки вже є, але текстових відгуків ще немає.'
                                : 'Розподіл оцінок з’явиться після першого відгуку.'}
                        </p>
                    )}
                </div>
            </div>
        </div>
    )
}

function ReviewForm({ product, onReviewAdded }) {
    const formId = useId()
    const ratingLabelId = `${formId}-rating-label`
    const ratingErrorId = `${formId}-rating-error`
    const textId = `${formId}-text`
    const textErrorId = `${formId}-text-error`

    const [rating, setRating] = useState(0)
    const [text, setText] = useState('')
    const [errors, setErrors] = useState({ rating: '', text: '' })
    const [formError, setFormError] = useState('')
    const [success, setSuccess] = useState('')
    const [submitting, setSubmitting] = useState(false)

    function handleRatingChange(value) {
        setRating(value)
        setErrors((prev) => ({ ...prev, rating: '' }))
        setFormError('')
        setSuccess('')
    }

    function handleTextChange(event) {
        setText(event.target.value)

        if (errors.text) {
            setErrors((prev) => ({ ...prev, text: '' }))
        }

        setFormError('')
        setSuccess('')
    }

    async function handleSubmit(event) {
        event.preventDefault()

        const nextErrors = { rating: '', text: '' }

        if (!rating) {
            nextErrors.rating = 'Оберіть оцінку.'
        }

        if (text.length > MAX_TEXT_LENGTH) {
            nextErrors.text = `Текст не може перевищувати ${MAX_TEXT_LENGTH} символів.`
        }

        setErrors(nextErrors)
        setSuccess('')
        setFormError('')

        if (nextErrors.rating || nextErrors.text) return

        setSubmitting(true)

        try {
            await addReview(product.id, { rating, text })
            setRating(0)
            setText('')
            setErrors({ rating: '', text: '' })
            setSuccess('Дякуємо! Ваш відгук додано.')
            onReviewAdded?.()
        } catch (error) {
            const reviewError = error?.fieldErrors?.review
            const reviewMessage = Array.isArray(reviewError)
                ? reviewError[0]
                : reviewError
            const message =
                reviewMessage ||
                error?.message ||
                'Не вдалося надіслати відгук. Спробуйте ще раз.'
            setFormError(message)
        } finally {
            setSubmitting(false)
        }
    }

    return (
        <form
            onSubmit={handleSubmit}
            className="rounded-2xl border border-line bg-white p-5 sm:p-6"
        >
            <h3 className="text-base font-semibold text-ink">Залишити відгук</h3>

            <div
                role="radiogroup"
                aria-labelledby={ratingLabelId}
                aria-describedby={errors.rating ? ratingErrorId : undefined}
                className="mt-4"
            >
                <p id={ratingLabelId} className="text-sm font-medium text-ink">
                    Ваша оцінка
                </p>
                <div className="mt-2 flex gap-1">
                    {STAR_VALUES.map((value) => (
                        <label key={value} className="cursor-pointer">
                            <input
                                type="radio"
                                name={`${formId}-rating`}
                                value={value}
                                checked={rating === value}
                                onChange={() => handleRatingChange(value)}
                                className="peer sr-only"
                            />
                            <span className="sr-only">{value} з 5</span>
                            <StarIcon
                                className={`h-7 w-7 rounded motion-safe:transition-colors peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent ${
                                    value <= rating
                                        ? 'fill-accent text-accent'
                                        : 'text-line'
                                }`}
                            />
                        </label>
                    ))}
                </div>
                {errors.rating && (
                    <p id={ratingErrorId} role="alert" className="mt-1.5 text-sm text-danger">
                        {errors.rating}
                    </p>
                )}
            </div>

            <div className="mt-4">
                <div className="flex items-baseline justify-between gap-3">
                    <label htmlFor={textId} className="text-sm font-medium text-ink">
                        Ваш відгук{' '}
                        <span className="font-normal text-muted">(необов’язково)</span>
                    </label>
                    <span className="text-xs text-muted">
                        {text.length}/{MAX_TEXT_LENGTH}
                    </span>
                </div>
                <textarea
                    id={textId}
                    rows={4}
                    maxLength={MAX_TEXT_LENGTH}
                    value={text}
                    onChange={handleTextChange}
                    aria-invalid={errors.text ? true : undefined}
                    aria-describedby={
                        errors.text ? `${textId}-hint ${textErrorId}` : `${textId}-hint`
                    }
                    placeholder="Поділіться враженнями від товару"
                    className={`mt-1.5 w-full resize-y rounded-xl border bg-white px-3 py-2 text-sm text-ink placeholder:text-muted focus:outline-none focus:ring-2 ${
                        errors.text
                            ? 'border-danger focus:border-danger focus:ring-danger/20'
                            : 'border-line focus:border-ink focus:ring-accent-soft'
                    }`}
                />
                <p id={`${textId}-hint`} className="mt-1.5 text-xs text-muted">
                    До {MAX_TEXT_LENGTH} символів.
                </p>
                {errors.text && (
                    <p id={textErrorId} role="alert" className="mt-1.5 text-sm text-danger">
                        {errors.text}
                    </p>
                )}
            </div>

            {formError && (
                <p role="alert" className="mt-3 text-sm text-danger">
                    {formError}
                </p>
            )}

            {success && (
                <p role="status" className="mt-3 text-sm text-ok">
                    {success}
                </p>
            )}

            <Button type="submit" className="mt-4" disabled={submitting}>
                {submitting ? 'Надсилаємо…' : 'Залишити відгук'}
            </Button>
        </form>
    )
}

export default function ReviewsSection({ product, onReviewAdded }) {
    const location = useLocation()
    const { status } = useAuth()
    const [state, setState] = useState({ reviews: [], error: null, key: null })
    const [reload, setReload] = useState(0)

    const currentKey = `${product.slug}|${reload}`

    useEffect(() => {
        let active = true
        const key = `${product.slug}|${reload}`

        async function load() {
            try {
                const data = await getReviews(product.slug)
                if (!active) return
                setState({ reviews: data, error: null, key })
            } catch (error) {
                if (!active) return
                setState({ reviews: [], error, key })
            }
        }

        load()

        return () => {
            active = false
        }
    }, [product.slug, reload])

    const isReady = state.key === currentKey
    const reviews = isReady ? state.reviews : []
    const error = isReady ? state.error : null
    const loading = !isReady

    const total = Number.isFinite(Number(product.reviewCount))
        ? Math.max(0, Math.trunc(Number(product.reviewCount)))
        : reviews.length

    const average = Number.isFinite(Number(product.rating))
        ? Number(product.rating)
        : reviews.length > 0
          ? reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length
          : 0

    const distribution = [5, 4, 3, 2, 1].map((rating) => {
        const count = reviews.filter((review) => review.rating === rating).length

        return {
            rating,
            count,
            percent: reviews.length ? Math.round((count / reviews.length) * 100) : 0,
        }
    })

    const nextPath = `${location.pathname}${location.search}#reviews`
    const loginTo = `/login?next=${encodeURIComponent(nextPath)}`

    if (loading) {
        return (
            <div className="space-y-6" aria-busy="true">
                <p role="status" className="sr-only">
                    Завантажуємо відгуки…
                </p>
                <div className="rounded-2xl border border-line bg-white p-5 sm:p-6">
                    <div className="grid gap-6 lg:grid-cols-[minmax(0,220px)_1fr] lg:gap-10">
                        <div className="flex items-center gap-4">
                            <Skeleton className="h-10 w-20 rounded-lg" />
                            <div className="space-y-2">
                                <Skeleton className="h-4 w-24 rounded" />
                                <Skeleton className="h-4 w-32 rounded" />
                            </div>
                        </div>
                        <div className="space-y-2">
                            {[0, 1, 2, 3, 4].map((item) => (
                                <Skeleton key={item} className="h-2 w-full rounded-full" />
                            ))}
                        </div>
                    </div>
                </div>
                <div className="space-y-4">
                    {[0, 1, 2].map((item) => (
                        <div key={item} className="border-t border-line pt-5">
                            <Skeleton className="h-4 w-40 rounded" />
                            <Skeleton className="mt-2 h-4 w-24 rounded" />
                            <Skeleton className="mt-3 h-4 w-full rounded" />
                            <Skeleton className="mt-2 h-4 w-4/5 rounded" />
                        </div>
                    ))}
                </div>
            </div>
        )
    }

    if (error) {
        return <ErrorState error={error} onRetry={() => setReload((n) => n + 1)} />
    }

    return (
        <div>
            <RatingSummary
                average={average}
                total={total}
                distribution={distribution}
                hasReviews={reviews.length > 0}
            />

            <div className="mt-6">
                {status === 'loading' ? (
                    <p className="text-sm text-muted">Перевіряємо сесію…</p>
                ) : status === 'authenticated' ? (
                    <ReviewForm product={product} onReviewAdded={onReviewAdded} />
                ) : (
                    <div className="rounded-2xl border border-line bg-cream p-5 sm:p-6">
                        <p className="text-sm font-medium text-ink">
                            Увійдіть, щоб залишити відгук.
                        </p>
                        <p className="mt-1 text-sm text-muted">
                            Ваша думка допоможе іншим покупцям.
                        </p>
                        <Button to={loginTo} className="mt-4">
                            Увійти
                        </Button>
                    </div>
                )}
            </div>

            <div className="mt-8">
                <h3 className="text-base font-semibold text-ink">Відгуки покупців</h3>
                {reviews.length === 0 ? (
                    <p className="mt-3 text-sm text-muted">
                        {total > 0
                            ? 'Поки немає відгуків із текстом.'
                            : 'Ще немає відгуків. Будьте першим, хто поділиться враженнями.'}
                    </p>
                ) : (
                    <ul className="mt-3 divide-y divide-line">
                        {reviews.map((review) => {
                            const date = formatDate(review.createdAt)

                            return (
                                <li key={review.id} className="py-6 first:pt-0 last:pb-0">
                                    <div className="flex flex-wrap items-start justify-between gap-2">
                                        <div>
                                            <p className="font-semibold text-ink">
                                                {review.userName}
                                            </p>
                                            <div className="mt-1 flex items-center gap-2">
                                                <Stars value={review.rating} />
                                                <span className="sr-only">
                                                    Оцінка {review.rating} з 5
                                                </span>
                                            </div>
                                        </div>
                                        {date && (
                                            <time
                                                dateTime={review.createdAt}
                                                className="text-xs text-muted"
                                            >
                                                {date}
                                            </time>
                                        )}
                                    </div>
                                    {review.text && (
                                        <p className="mt-3 whitespace-pre-line break-words text-sm leading-relaxed text-ink">
                                            {review.text}
                                        </p>
                                    )}
                                </li>
                            )
                        })}
                    </ul>
                )}
            </div>
        </div>
    )
}
