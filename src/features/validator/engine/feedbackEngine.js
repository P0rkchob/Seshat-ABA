export function buildFeedback(result) {

    return result.findings.map(item => item.message);

}