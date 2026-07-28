export function validateList(text) {

    return text
        .split(",")
        .map(item => item.trim())
        .filter(Boolean);

}