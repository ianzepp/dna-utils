/**
 * Biological Safety Validation Examples
 */

import {
    stringToDNA,
    bytesToDNA,
    validateBiologicalSafety,
    ensureU32Alignment,
    calculateGCContent,
    findHomopolymers,
    formatForDisplay
} from '../src/index.js';

console.log('=== Biological Safety Validation Examples ===\n');

// Example 1: Validate good sequence
console.log('Example 1: Optimal Sequence');
const text1 = "ACGT".repeat(10); // Perfect balance
const dna1 = text1;

const validation1 = validateBiologicalSafety(dna1);
console.log(`Sequence: ${dna1.substring(0, 40)}...`);
console.log(`Valid: ${validation1.isValid ? '✓' : '✗'}`);
console.log(`GC Content: ${(validation1.metrics.gcContent * 100).toFixed(1)}%`);
console.log(`Homopolymers: ${validation1.metrics.homopolymerCount}`);
console.log(`Length: ${validation1.metrics.length} bases`);
console.log(`U32 Aligned: ${validation1.metrics.isAligned ? '✓' : '✗'}\n`);

// Example 2: Low GC content warning
console.log('Example 2: Low GC Content');
const text2 = "AAATAAATAAATAAAT"; // 0% GC
const dna2 = text2;

const validation2 = validateBiologicalSafety(dna2);
console.log(`Sequence: ${dna2}`);
console.log(`Valid: ${validation2.isValid ? '✓' : '✗'}`);
console.log(`GC Content: ${(validation2.metrics.gcContent * 100).toFixed(1)}% (optimal: 40-60%)`);
console.log(`Warnings: ${validation2.warnings.length}`);
if (validation2.warnings.length > 0) {
    validation2.warnings.forEach(w => console.log(`  - ${w}`));
}
console.log();

// Example 3: Homopolymer detection
console.log('Example 3: Homopolymer Detection');
const text3 = "ACGTAAAAACGTCCCCACGTGGGG";
const dna3 = text3;

const homopolymers3 = findHomopolymers(dna3);
console.log(`Sequence: ${dna3}`);
console.log(`Homopolymers found: ${homopolymers3.length}`);
homopolymers3.forEach(h => {
    console.log(`  - ${h.sequence} at position ${h.position} (length ${h.length})`);
});

const validation3 = validateBiologicalSafety(dna3);
console.log(`Warnings: ${validation3.warnings.length}`);
if (validation3.warnings.length > 0) {
    validation3.warnings.forEach(w => console.log(`  - ${w}`));
}
console.log();

// Example 4: Real-world example (text encoding)
console.log('Example 4: Real-World Text Encoding');
const realText = "Hello, DNA storage!";
let realDNA = stringToDNA(realText);

// Ensure alignment
realDNA = ensureU32Alignment(realDNA);

const validation4 = validateBiologicalSafety(realDNA);
console.log(`Original text: "${realText}"`);
console.log(`DNA length: ${realDNA.length} bases`);
console.log(`GC Content: ${(validation4.metrics.gcContent * 100).toFixed(1)}%`);
console.log(`Homopolymers: ${validation4.metrics.homopolymerCount}`);
console.log(`Longest homopolymer: ${validation4.metrics.longestHomopolymer} bases`);
console.log(`U32 Aligned: ${validation4.metrics.isAligned ? '✓' : '✗'}`);
console.log(`\nBiologically safe for synthesis: ${validation4.isValid && validation4.warnings.length === 0 ? '✓' : '⚠️'}\n`);

// Example 5: Display formatted sequence
console.log('Example 5: Formatted Display');
const longText = "The quick brown fox jumps over the lazy dog";
let longDNA = stringToDNA(longText);
longDNA = ensureU32Alignment(longDNA);

console.log(`Original: "${longText}"`);
console.log(`DNA Sequence (${longDNA.length} bases):\n`);
console.log(formatForDisplay(longDNA, {
    lineLength: 60,
    groupSize: 10,
    showLineNumbers: true
}));

const validation5 = validateBiologicalSafety(longDNA);
console.log(`\nMetrics:`);
console.log(`  GC Content: ${(validation5.metrics.gcContent * 100).toFixed(1)}%`);
console.log(`  Homopolymers: ${validation5.metrics.homopolymerCount}`);
console.log(`  Safe for synthesis: ${validation5.warnings.length === 0 ? '✓' : '⚠️'}\n`);
