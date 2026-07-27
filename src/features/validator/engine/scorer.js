export function calculateScore(results){

let score=100;


score -= results.errors.length * 10;

score -= results.warnings.length * 5;


return Math.max(score,0);

}