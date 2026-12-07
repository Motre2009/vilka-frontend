export function pickRootCategories(categories) {
    const list = Array.isArray(categories) ? categories : []
    const roots = list.filter((category) => category.parentCategoryId === null)

    return roots.length > 0 ? roots : list
}
