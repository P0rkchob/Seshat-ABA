import abaRules from "../../data/aba_sections.json";

import {
generateFeedback
}
from "./feedbackEngine";


export function validateSection(
sectionName,
text
){


const section =
abaRules[sectionName];


if(!section){

console.error(
"Missing section:",
sectionName
);

return [];

}


return generateFeedback(
text,
section
);


}