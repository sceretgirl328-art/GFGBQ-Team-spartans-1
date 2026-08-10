const { JSDOM } = require('jsdom');

function setupDOM(numQuestions) {
    const dom = new JSDOM(`<!DOCTYPE html><form id="assessmentForm"><div id="container"></div></form>`);
    const document = dom.window.document;
    const container = document.getElementById('container');

    let html = '';
    for (let i = 0; i < numQuestions; i++) {
        html += `
            <div class="question">
                <p><strong>${i + 1}. Question</strong></p>
                <label><input type="radio" name="q${i}" value="4" checked> A</label>
                <label><input type="radio" name="q${i}" value="3"> B</label>
                <label><input type="radio" name="q${i}" value="2"> C</label>
                <label><input type="radio" name="q${i}" value="1"> D</label>
                <label><input type="radio" name="q${i}" value="0"> E</label>
            </div>
        `;
    }
    container.innerHTML = html;
    return { document, container };
}

function runBenchmark() {
    const numQuestions = 100; // Reduced for faster benchmarking
    const { document, container } = setupDOM(numQuestions);
    const questions = new Array(numQuestions).fill({});

    const form = document.getElementById('assessmentForm');

    // Original implementation
    const startOriginal = performance.now();
    for (let run = 0; run < 1000; run++) {
        let total = 0;
        let allAnswered = true;
        questions.forEach((_, i) => {
            const selected = document.querySelector(`input[name="q${i}"]:checked`);
            if (selected) {
                total += parseInt(selected.value);
            } else {
                allAnswered = false;
            }
        });
    }
    const timeOriginal = performance.now() - startOriginal;

    // Optimized implementation (FormData)
    const startOptimizedFormData = performance.now();
    for (let run = 0; run < 1000; run++) {
        let total = 0;
        // Mocking FormData since JSDOM FormData doesn't always play perfectly with constructed inputs
        // Alternative approach using querySelectorAll
        const selectedInputs = document.querySelectorAll('#container input:checked');
        let allAnswered = selectedInputs.length === questions.length;
        if (allAnswered) {
             for (let i = 0; i < selectedInputs.length; i++) {
                total += parseInt(selectedInputs[i].value);
            }
        }
    }
    const timeOptimizedFormData = performance.now() - startOptimizedFormData;

    // Optimized implementation (Form elements reference)
    const startOptimizedForm = performance.now();
    for (let run = 0; run < 1000; run++) {
        let total = 0;
        let allAnswered = true;

        for (let i = 0; i < questions.length; i++) {
            const radios = form.elements[`q${i}`];
            // JSDOM form.elements acts similarly to RadioNodeList
            let val = null;
            if (radios.value !== undefined && radios.value !== "") {
               val = radios.value; // For radio group
            } else {
               // Fallback if RadioNodeList isn't fully supported by JSDOM
               for(let j=0; j<radios.length; j++) {
                   if (radios[j].checked) {
                       val = radios[j].value;
                       break;
                   }
               }
            }

            if (val !== null && val !== "") {
                total += parseInt(val);
            } else {
                allAnswered = false;
            }
        }
    }
    const timeOptimizedForm = performance.now() - startOptimizedForm;

    // Optimized implementation (querySelectorAll outside loop)
    const startOptimizedQS = performance.now();
    for (let run = 0; run < 1000; run++) {
         let total = 0;
         let allAnswered = true;
         // Find all checked inputs inside the container
         const checkedInputs = container.querySelectorAll('input:checked');

         if (checkedInputs.length === questions.length) {
             for(let i=0; i<checkedInputs.length; i++){
                 total += parseInt(checkedInputs[i].value);
             }
         } else {
             allAnswered = false;
         }
    }
    const timeOptimizedQS = performance.now() - startOptimizedQS;

    console.log(`Original Time: ${timeOriginal.toFixed(2)}ms`);
    console.log(`Optimized (querySelectorAll): ${timeOptimizedQS.toFixed(2)}ms`);
    console.log(`Improvement: ${((timeOriginal - timeOptimizedQS) / timeOriginal * 100).toFixed(2)}%`);
}

runBenchmark();
