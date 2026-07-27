import { validatePrograms } from "../modules/programs/programValidator";
import { validateList } from "../modules/lists/listValidator";


export function runValidator({
    section,
    text,
    company
}) {


  switch (section) {

    case "Programs Run":
        return validatePrograms(text, company);

    case "Behaviors":
        return validateBehaviors(text, company);

    case "Clinical Status":
        return validateClinicalStatus(text, company);

    case "Summary":
        return validateSummary(text, company);

}}