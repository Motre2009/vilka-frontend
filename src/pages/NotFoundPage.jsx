import Button from '../components/ui/Button'

export default function NotFoundPage() {
    return (
        <div className="mx-auto max-w-7xl px-4 py-20 text-center">
            <p className="text-5xl font-bold text-orange-500">404</p>
            <h1 className="mt-4 text-2xl font-bold text-neutral-900">Сторінку не знайдено</h1>
            <p className="mt-2 text-sm text-neutral-500">Перевірте адресу або поверніться на головну.</p>
            <Button to="/" className="mt-6">
                На головну
            </Button>
        </div>
    )
}
