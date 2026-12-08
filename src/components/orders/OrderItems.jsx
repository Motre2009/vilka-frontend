import ProductImage from '../ui/ProductImage'
import { formatPrice } from '../../utils/formatPrice'

export default function OrderItems({ items = [], className = '' }) {
    return (
        <ul className={`divide-y divide-line ${className}`}>
            {items.map((item, index) => (
                <li
                    key={`${item.productId}-${index}`}
                    className="flex gap-3 py-3 first:pt-0 last:pb-0"
                >
                    {item.imageUrl && (
                        <ProductImage
                            src={item.imageUrl}
                            alt={item.productName}
                            className="h-14 w-14 shrink-0 rounded-lg"
                        />
                    )}
                    <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium text-ink">
                            {item.productName}
                        </p>
                        <p className="mt-0.5 text-xs text-muted">
                            {item.quantity} × {formatPrice(item.unitPrice)}
                        </p>
                    </div>
                    <p className="shrink-0 text-sm font-semibold text-ink">
                        {formatPrice(item.lineTotal ?? item.unitPrice * item.quantity)}
                    </p>
                </li>
            ))}
        </ul>
    )
}
