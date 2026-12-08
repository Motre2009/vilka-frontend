import Button from '../ui/Button'
import { PlugIcon } from '../ui/Icons'

export default function OrderNotFound() {
    return (
        <div className="mx-auto max-w-lg rounded-2xl border border-line bg-white px-6 py-14 text-center">
            <PlugIcon className="mx-auto h-10 w-10 text-muted" />
            <h1 className="mt-4 text-xl font-semibold text-ink">
                Замовлення не знайдено
            </h1>
            <p className="mt-2 text-sm text-muted">
                Можливо, посилання застаріло або замовлення належить іншому
                користувачу.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
                <Button to="/orders">Мої замовлення</Button>
                <Button to="/catalog" variant="outline">
                    До каталогу
                </Button>
            </div>
        </div>
    )
}
