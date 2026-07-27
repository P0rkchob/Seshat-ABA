export function scoreConfidence(result) {

    if (result.exact)
        return 100;

    if (result.keywords.length >= 2)
        return 80;

    if (result.keywords.length === 1)
        return 60;

    return 0;

}