import { conceptPresent } from "./conceptMatcher";


export function generateFeedback(text, section){


const feedback = [];


Object.entries(section.concepts).forEach(
([name, concept]) => {


const conceptFound =
conceptPresent(
text,
concept
);



const confidence =
conceptFound
?
0.90
:
0.40;



const passed =
confidence >= concept.minimumConfidence;



feedback.push({

concept:name,

passed,

confidence,

question: concept.question,

feedback: concept.feedback,

definition: concept.definition,

examples: concept.examples

});


});


return feedback;


}