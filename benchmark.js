const { performance } = require('perf_hooks');

const questions = [];
for (let i = 0; i < 1000; i++) {
    questions.push({
        q: "Test question " + i,
        options: ["Option 1 (4)", "Option 2 (3)", "Option 3 (2)", "Option 4 (1)", "Option 5 (0)"]
    });
}

function runBaseline() {
    let html = '';
    const start = performance.now();
    for (let iter = 0; iter < 100; iter++) {
        questions.forEach((q, i) => {
            let str = `<p><strong>${i + 1}. ${q.q}</strong></p>`;
            str += q.options.map(opt => {
                const value = opt.match(/\((\d+)\)/)[1];
                const text = opt.split(' (')[0];
                return `<label><input type="radio" name="q${i}" value="${value}"> ${text}</label>`;
            }).join('');
            html += str;
        });
    }
    const end = performance.now();
    return end - start;
}

function runOptimized() {
    let html = '';
    const start = performance.now();
    const valueRegex = /\((\d+)\)/;
    for (let iter = 0; iter < 100; iter++) {
        questions.forEach((q, i) => {
            let str = `<p><strong>${i + 1}. ${q.q}</strong></p>`;
            str += q.options.map(opt => {
                const value = opt.match(valueRegex)[1];
                const text = opt.split(' (')[0];
                return `<label><input type="radio" name="q${i}" value="${value}"> ${text}</label>`;
            }).join('');
            html += str;
        });
    }
    const end = performance.now();
    return end - start;
}

const baselineTime = runBaseline();
const optimizedTime = runOptimized();

console.log(`Baseline time: ${baselineTime.toFixed(2)} ms`);
console.log(`Optimized time: ${optimizedTime.toFixed(2)} ms`);
console.log(`Improvement: ${((baselineTime - optimizedTime) / baselineTime * 100).toFixed(2)}%`);
