export function conceptPresent(text, concept) {

    const lowerText = text.toLowerCase();


    // Check required words
    if (concept.requiredWords?.length) {

        const foundWords = concept.requiredWords.filter(
            word => lowerText.includes(word.toLowerCase())
        );


        return foundWords.length > 0;

    }


    // Check preferred phrases
    if (concept.preferredPhrases?.length) {

        const foundPhrase = concept.preferredPhrases.some(
            phrase =>
                lowerText.includes(phrase.toLowerCase())
        );


        return foundPhrase;

    }


    // Check keywords if they exist
    if (concept.keywords?.length) {

        return concept.keywords.some(
            keyword =>
                lowerText.includes(keyword.toLowerCase())
        );

    }


    return false;

}