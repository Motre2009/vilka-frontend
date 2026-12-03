const priceFormatter = new Intl.NumberFormat('uk-UA', {
    maximumFractionDigits: 0,
})

export function formatPrice(value) {
    return `${priceFormatter.format(value)} ₴`
}
