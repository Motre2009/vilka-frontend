const pluralRules = new Intl.PluralRules('uk-UA')

const REVIEW_FORMS = {
    one: 'відгук',
    few: 'відгуки',
    many: 'відгуків',
    other: 'відгуків',
}

export function formatReviewCount(count) {
    const value = Number.isFinite(Number(count))
        ? Math.max(0, Math.trunc(Number(count)))
        : 0

    return `${value} ${REVIEW_FORMS[pluralRules.select(value)]}`
}
