import { validatePrograms } from "../modules/programs";
import { validateConcepts } from "../modules/concepts";
import { validateBehaviors } from "../modules/behaviors";

export function runValidator(section, text, company) {

    switch (section) {

        case "Programs Run":
            return validatePrograms(text, company);

        case "Clinical Status":
            return validateConcepts(text, company);

        case "Behaviors":
            return validateBehaviors(text, company);

        default:
            return {
                passed: true,
                score: 100,
                findings: []
            };

    }

}