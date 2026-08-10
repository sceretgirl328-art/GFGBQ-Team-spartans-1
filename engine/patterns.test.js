import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalizeInputs } from './patterns.js';

test('normalizeInputs maps normal values correctly', () => {
    const input = {
        family_history: true,
        bilirubin_trend: 1,
        cholesterol: 200,
        ggt: 50,
        activity: 2,
        sleep: 6,
        nutrition: 35,
        stress: 75
    };

    const expected = {
        family_history: true,
        bilirubin_trend: 0.5,
        cholesterol: 0.5,
        ggt: 0.5,
        activity: 0.6,
        sleep: 0.25,
        nutrition: 0.5,
        stress: 0.5
    };

    assert.deepEqual(normalizeInputs(input), expected);
});

test('normalizeInputs handles boundary/clamped values correctly', () => {
    const input = {
        family_history: false,
        bilirubin_trend: 4,
        cholesterol: 300,
        ggt: 150,
        activity: 6,
        sleep: 9,
        nutrition: 80,
        stress: 40
    };

    const expected = {
        family_history: false,
        bilirubin_trend: 1,
        cholesterol: 1,
        ggt: 1,
        activity: 0,
        sleep: 0,
        nutrition: 0,
        stress: 0
    };

    assert.deepEqual(normalizeInputs(input), expected);
});

test('normalizeInputs handles missing bilirubin_trend correctly', () => {
    const input = {
        family_history: null,
        cholesterol: 150,
        ggt: 0,
        activity: 5,
        sleep: 8,
        nutrition: 70,
        stress: 50
    };

    const expected = {
        family_history: null,
        bilirubin_trend: 0,
        cholesterol: 0,
        ggt: 0,
        activity: 0,
        sleep: 0,
        nutrition: 0,
        stress: 0
    };

    assert.deepEqual(normalizeInputs(input), expected);
});
