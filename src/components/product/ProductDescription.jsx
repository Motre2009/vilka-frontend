import { CheckIcon } from '../ui/Icons'
import { describeProduct } from '../../utils/describeProduct'

export default function ProductDescription({ product }) {
    const description = describeProduct(product)
    const features = Object.entries(product.specs ?? {}).slice(0, 4)

    return (
        <div className="max-w-3xl">
            <p className="whitespace-pre-line break-words text-sm leading-relaxed text-muted sm:text-base">
                {description}
            </p>

            {features.length > 0 && (
                <div className="mt-6">
                    <h3 className="text-base font-semibold text-ink">Ключові особливості</h3>
                    <ul className="mt-3 grid gap-x-6 gap-y-2 sm:grid-cols-2">
                        {features.map(([key, value]) => (
                            <li key={key} className="flex items-start gap-2 text-sm text-ink">
                                <CheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-ok" />
                                <span>
                                    <span className="text-muted">{key}:</span>{' '}
                                    {value == null || value === '' ? '—' : String(value)}
                                </span>
                            </li>
                        ))}
                    </ul>
                </div>
            )}
        </div>
    )
}
