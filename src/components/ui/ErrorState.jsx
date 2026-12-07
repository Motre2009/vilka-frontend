import Button from './Button'
import { PlugIcon } from './Icons'

const TITLES = {
    network: "Немає з'єднання з сервером",
    server: 'Сервер не відповідає',
}

export default function ErrorState({ error, onRetry }) {
    const title = TITLES[error?.kind] ?? 'Щось пішло не так'

    return (
        <div role="alert" className="mx-auto max-w-lg rounded-2xl border border-line bg-white px-6 py-14 text-center">
            <PlugIcon className="mx-auto h-10 w-10 text-muted" />
            <h2 className="mt-4 text-xl font-semibold text-ink">{title}</h2>
            <p className="mt-2 text-sm text-muted">{error?.message ?? 'Спробуйте ще раз.'}</p>
            {onRetry && (
                <Button className="mt-6" onClick={onRetry}>
                    Спробувати ще
                </Button>
            )}
        </div>
    )
}
