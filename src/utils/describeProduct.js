export function describeProduct(product) {
    const description = product?.description?.trim()
    if (description) return description

    const name = product?.name?.trim()
    const brand = product?.brand?.trim()
    const specsCount = Object.keys(product?.specs ?? {}).length

    let title = ''

    const nameIncludesBrand =
        Boolean(name && brand) && name.toLowerCase().includes(brand.toLowerCase())

    if (name && brand && !nameIncludesBrand) {
        title = `${name} від ${brand}.`
    } else if (name) {
        title = `${name}.`
    } else if (brand) {
        title = `Товар бренду ${brand}.`
    }

    if (!title) return 'Опис для цього товару ще не додано.'

    return specsCount > 0 ? `${title} Основні характеристики наведено нижче.` : title
}
