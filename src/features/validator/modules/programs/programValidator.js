import { matchProgram } from "./programMatcher";
import { matchKeywords } from "./keywordMatcher";
import { classifyCategory } from "./categoryClassifier";
import { scoreConfidence } from "../../scoring/confidenceScore";

export function validatePrograms(text, company) {

    const programs = text
        .split(",")
        .map(p => p.trim())
        .filter(Boolean);

    return programs.map(program => {

        const exact = matchProgram(program, company);

        const keywords = matchKeywords(program);

        const category = classifyCategory(exact, keywords);

        const confidence = scoreConfidence({
            exact,
            keywords,
            category
        });

        return {
            input: program,
            exact,
            keywords,
            category,
            confidence
        };

    });

}