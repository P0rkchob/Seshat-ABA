export function generateFeedback(validation){

    let feedback=[];


    validation.errors.forEach(error=>{

        feedback.push({
            severity:"warning",
            message:error
        });

    });


    validation.suggestions.forEach(item=>{

        feedback.push({
            severity:"suggestion",
            message:item
        });

    });


    return feedback;

}