import Button from '../components/ui/Button'

export default function NotFoundPage() {
    return (
        <div className="mx-auto max-w-7xl px-4 py-20 text-center sm:px-6 lg:px-8">
            <p className="font-display text-6xl font-semibold text-accent">
                404
            </p>
            <h1 className="mt-4 text-2xl font-semibold text-ink">
                Сторінку не знайдено
            </h1>
            <p className="mt-2 text-sm text-muted">
                Перевірте адресу або поверніться на головну.
            </p>
            <Button to="/" className="mt-6">
                На головну
            </Button>
        </div>
    )
}
