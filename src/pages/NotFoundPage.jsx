import Button from '../components/ui/Button'

export default function NotFoundPage() {
    return (
        <div className="mx-auto flex min-h-[60vh] max-w-7xl flex-col items-center justify-center px-4 py-20 text-center sm:px-6 lg:px-8">
            <p className="font-display text-8xl font-semibold leading-none tracking-tight text-accent sm:text-9xl">
                404
            </p>
            <h1 className="mt-6 text-2xl font-semibold text-ink sm:text-3xl">
                Сторінку не знайдено
            </h1>
            <p className="mt-2 max-w-md text-sm text-muted">
                Перевірте адресу або поверніться на головну — там на вас чекає
                вся техніка Vilka.
            </p>
            <Button to="/" size="lg" className="mt-8">
                На головну
            </Button>
        </div>
    )
}
