import { getOrderStatusClasses, getOrderStatusLabel } from '../../utils/orderStatus'

export default function OrderStatusBadge({ status, className = '' }) {
    return (
        <span
            className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${getOrderStatusClasses(status)} ${className}`}
        >
            {getOrderStatusLabel(status)}
        </span>
    )
}
