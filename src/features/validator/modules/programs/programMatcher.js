import corePrograms from "../../data/programs/core_programs.json";

export function matchProgram(input) {

    const search = input.toLowerCase();

    for (const program of corePrograms) {

        const names = [
            program.displayName,
            ...(program.aliases || [])
        ];

        if (names.some(name => name.toLowerCase() === search)) {
            return program;
        }

    }

    return null;

}