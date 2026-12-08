const STATUS_LABELS = {
    pending_payment: 'Очікує оплати',
    paid: 'Оплачено',
    cancelled: 'Скасовано',
}

const STATUS_CLASSES = {
    pending_payment: 'bg-sun/30 text-ink',
    paid: 'bg-ok/10 text-ok',
    cancelled: 'bg-danger/10 text-danger',
}

export function getOrderStatusLabel(status) {
    return STATUS_LABELS[status] ?? 'Невідомий статус'
}

export function getOrderStatusClasses(status) {
    return STATUS_CLASSES[status] ?? 'bg-sand text-muted'
}
