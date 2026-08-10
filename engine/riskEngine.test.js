import test from 'node:test';
import assert from 'node:assert';
import { calculateRisk } from './riskEngine.js';

test('calculateRisk should calculate the correct risk probability', () => {
    const norm = {
        family_history: 1,
        bilirubin_trend: 0.5,
        cholesterol: 0.8,
        ggt: 0.9,
        activity: 0.4,
        sleep: 0.3,
        nutrition: 0.6,
        stress: 0.7
    };

    const expectedScore = (1 * 0.45) + (0.5 * 0.20) + (0.8 * 0.15) + (0.9 * 0.10) + (0.4 * 0.05) + (0.3 * 0.05) + (0.6 * 0.05) + (0.7 * 0.05);
    const expectedRiskProb = 1 / (1 + Math.exp(-10 * (expectedScore - 0.5)));

    const riskProb = calculateRisk(norm);

    // Check if the result is correct within a reasonable precision
    assert.ok(Math.abs(riskProb - expectedRiskProb) < 1e-6, `Expected ${expectedRiskProb} but got ${riskProb}`);
});

test('calculateRisk should calculate correctly for 0s', () => {
    const norm = {
        family_history: 0,
        bilirubin_trend: 0,
        cholesterol: 0,
        ggt: 0,
        activity: 0,
        sleep: 0,
        nutrition: 0,
        stress: 0
    };

    const expectedScore = 0;
    const expectedRiskProb = 1 / (1 + Math.exp(-10 * (expectedScore - 0.5)));

    const riskProb = calculateRisk(norm);
    assert.ok(Math.abs(riskProb - expectedRiskProb) < 1e-6);
});

test('calculateRisk should calculate correctly for 1s', () => {
    const norm = {
        family_history: 1,
        bilirubin_trend: 1,
        cholesterol: 1,
        ggt: 1,
        activity: 1,
        sleep: 1,
        nutrition: 1,
        stress: 1
    };

    const expectedScore = 0.45 + 0.20 + 0.15 + 0.10 + 0.05 + 0.05 + 0.05 + 0.05; // 1.0
    const expectedRiskProb = 1 / (1 + Math.exp(-10 * (expectedScore - 0.5)));

    const riskProb = calculateRisk(norm);
    assert.ok(Math.abs(riskProb - expectedRiskProb) < 1e-6);
});
