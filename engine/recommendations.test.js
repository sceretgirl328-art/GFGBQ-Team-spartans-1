import { test } from 'node:test';
import assert from 'node:assert';
import { getRecommendations } from './recommendations.js';

test('getRecommendations returns correct recommendation for low risk (< 0.2)', () => {
    const expected = "Low estimated early risk. Maintain balanced nutrition rich in fat-soluble vitamins (A, D, E, K), regular physical activity, adequate sleep, and routine pediatric monitoring of growth and liver function.";
    assert.strictEqual(getRecommendations(0.1), expected);
    assert.strictEqual(getRecommendations(0.19), expected);
    assert.strictEqual(getRecommendations(-0.1), expected); // Edge case
});

test('getRecommendations returns correct recommendation for moderate risk (0.2 <= x < 0.5)', () => {
    const expected = "Moderate estimated risk. Recommend consultation with a pediatric gastroenterologist for serial liver enzyme and bilirubin monitoring. Consider genetic counseling if family history is positive. Optimize lifestyle: ensure high-calorie nutrition, vitamin supplementation, and stress reduction techniques.";
    assert.strictEqual(getRecommendations(0.2), expected); // Lower boundary
    assert.strictEqual(getRecommendations(0.35), expected);
    assert.strictEqual(getRecommendations(0.49), expected); // Upper boundary
});

test('getRecommendations returns correct recommendation for high risk (>= 0.5)', () => {
    const expected = "High estimated early risk. Urgent specialist evaluation advised, including genetic testing (JAG1/NOTCH2), echocardiography for cardiac involvement, spinal imaging for vertebral anomalies, and ophthalmologic exam. Preventive measures: fat-soluble vitamin supplementation, potential pruritus management, nutritional support for malabsorption, and avoidance of contact sports if vascular concerns arise.";
    assert.strictEqual(getRecommendations(0.5), expected); // Lower boundary
    assert.strictEqual(getRecommendations(0.8), expected);
    assert.strictEqual(getRecommendations(1.0), expected);
});
