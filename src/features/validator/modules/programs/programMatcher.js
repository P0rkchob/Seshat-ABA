import programs from "../../data/programs/core_programs.json";

export function matchProgram(input) {

    const search = input.toLowerCase();

    const match = programs.find(program => {

        return [

            program.displayName,

            ...(program.aliases || [])

        ].some(name =>

            name.toLowerCase() === search

        );

    });

    if (!match) {

        return {

            input,

            recognized: false,

            message: "Program not recognized."

        };

    }

    return {

        input,

        recognized: true,

        program: match,

        message: `${match.displayName} recognized.`

    };

}