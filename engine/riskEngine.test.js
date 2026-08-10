import { describe, it } from 'node:test';
import assert from 'node:assert';
import { calculateRisk } from './riskEngine.js';

describe('calculateRisk Engine', () => {
    it('should return a baseline probability when all inputs are zero', () => {
        const normZero = {
            family_history: 0,
            bilirubin_trend: 0,
            cholesterol: 0,
            ggt: 0,
            activity: 0,
            sleep: 0,
            nutrition: 0,
            stress: 0
        };
        const prob = calculateRisk(normZero);
        // expected score is 0
        // prob = 1 / (1 + exp(-10 * (0 - 0.5))) = 1 / (1 + exp(5)) ≈ 0.00669
        assert.ok(prob > 0 && prob < 0.01, `Expected low risk, got ${prob}`);
    });

    it('should return a high probability when all inputs are maxed out (1)', () => {
        const normMax = {
            family_history: 1,
            bilirubin_trend: 1,
            cholesterol: 1,
            ggt: 1,
            activity: 1,
            sleep: 1,
            nutrition: 1,
            stress: 1
        };
        const prob = calculateRisk(normMax);
        // expected score is 0.45 + 0.20 + 0.15 + 0.10 + 0.05 + 0.05 + 0.05 + 0.05 = 1.1
        // prob = 1 / (1 + exp(-10 * (1.1 - 0.5))) = 1 / (1 + exp(-6)) ≈ 0.9975
        assert.ok(prob > 0.99 && prob <= 1, `Expected high risk, got ${prob}`);
    });

    it('should return exactly 0.5 probability when score is 0.5', () => {
        const normThreshold = {
            family_history: 1, // 0.45
            bilirubin_trend: 0, // 0
            cholesterol: 0, // 0
            ggt: 0, // 0
            activity: 1, // 0.05
            sleep: 0, // 0
            nutrition: 0, // 0
            stress: 0 // 0
        };
        const prob = calculateRisk(normThreshold);
        // expected score = 0.45 + 0.05 = 0.5
        // prob = 1 / (1 + exp(-10 * (0.5 - 0.5))) = 1 / (1 + exp(0)) = 1 / 2 = 0.5
        assert.strictEqual(prob, 0.5);
    });

    it('should return a valid probability for partial mixed inputs', () => {
        const normMixed = {
            family_history: 0.5,
            bilirubin_trend: 0.2,
            cholesterol: 0.8,
            ggt: 0.1,
            activity: 0.9,
            sleep: 0.4,
            nutrition: 0.7,
            stress: 0.3
        };
        const prob = calculateRisk(normMixed);
        assert.ok(prob > 0 && prob < 1);
        assert.ok(!Number.isNaN(prob));
    });

    it('should return NaN if missing properties exist resulting in undefined arithmetic', () => {
        const normIncomplete = {
            family_history: 1,
            // missing other fields
        };
        const prob = calculateRisk(normIncomplete);
        assert.ok(Number.isNaN(prob), 'Expected NaN due to undefined property math');
    });
});
