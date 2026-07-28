import { matchProgram } from "./programMatcher";

export function validatePrograms(text) {

    const findings = text
        .split(",")
        .map(item => matchProgram(item.trim()));

    return {

        passed: findings.every(item => item.recognized),

        score: 100,

        findings

    };

}