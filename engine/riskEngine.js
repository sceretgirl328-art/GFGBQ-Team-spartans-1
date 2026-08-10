// Note: This logic is a frontend approximation of the Python ML model found in the `Python` file.
// Unifying them would require either rewriting the ML model in JS (e.g. using TensorFlow.js)
// or standing up the Python code as a backend API, which is a major architectural change.

const RISK_WEIGHTS = {
    family_history: 0.45,
    bilirubin_trend: 0.20,
    cholesterol: 0.15,
    ggt: 0.10,
    activity: 0.05,
    sleep: 0.05,
    nutrition: 0.05,
    stress: 0.05
};

export function calculateRisk(norm) {
    let score = 0;
    
    for (const [key, weight] of Object.entries(RISK_WEIGHTS)) {
        if (key in norm) {
            score += norm[key] * weight;
        }
    }
    
    const riskProb = 1 / (1 + Math.exp(-10 * (score - 0.5)));
    return riskProb;
}
