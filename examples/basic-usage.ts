/**
 * Basic Usage Examples for DNA Utils
 */

import {
    stringToDNA,
    dnaToString,
    jsonToDNA,
    dnaToJSON,
    bytesToDNA,
    dnaToBytes
} from '../src/index.js';

console.log('=== Basic DNA Encoding Examples ===\n');

// Example 1: Simple text encoding
console.log('Example 1: Text Encoding');
const text1 = "Hello, DNA!";
const dna1 = stringToDNA(text1);
const decoded1 = dnaToString(dna1);

console.log(`Original: ${text1}`);
console.log(`DNA:      ${dna1}`);
console.log(`Decoded:  ${decoded1}`);
console.log(`Match:    ${text1 === decoded1 ? '✓' : '✗'}\n`);

// Example 2: Unicode support
console.log('Example 2: Unicode Support');
const text2 = "Hello 世界! 🧬";
const dna2 = stringToDNA(text2);
const decoded2 = dnaToString(dna2);

console.log(`Original: ${text2}`);
console.log(`DNA:      ${dna2.substring(0, 40)}... (truncated)`);
console.log(`Decoded:  ${decoded2}`);
console.log(`Match:    ${text2 === decoded2 ? '✓' : '✗'}\n`);

// Example 3: JSON encoding
console.log('Example 3: JSON Encoding');
const data3 = {
    success: true,
    user: {
        id: 42,
        name: "Alice",
        email: "alice@example.com"
    },
    tags: ["admin", "active"]
};

const dna3 = jsonToDNA(data3);
const decoded3 = dnaToJSON(dna3);

console.log('Original:', JSON.stringify(data3, null, 2));
console.log(`DNA Length: ${dna3.length} bases`);
console.log('Decoded:', JSON.stringify(decoded3, null, 2));
console.log(`Match: ${JSON.stringify(data3) === JSON.stringify(decoded3) ? '✓' : '✗'}\n`);

// Example 4: Raw bytes
console.log('Example 4: Raw Byte Encoding');
const bytes4 = new Uint8Array([72, 101, 108, 108, 111]); // "Hello"
const dna4 = bytesToDNA(bytes4);
const decoded4 = dnaToBytes(dna4);

console.log(`Original bytes: [${Array.from(bytes4).join(', ')}]`);
console.log(`DNA: ${dna4}`);
console.log(`Decoded bytes: [${Array.from(decoded4).join(', ')}]`);
console.log(`Match: ${bytes4.every((b, i) => b === decoded4[i]) ? '✓' : '✗'}\n`);

// Example 5: All byte values
console.log('Example 5: Round-trip Test (All Byte Values)');
const allBytes = new Uint8Array(256);
for (let i = 0; i < 256; i++) {
    allBytes[i] = i;
}

const dnaAll = bytesToDNA(allBytes);
const decodedAll = dnaToBytes(dnaAll);

const match = allBytes.every((b, i) => b === decodedAll[i]);
console.log(`Encoded 256 bytes → ${dnaAll.length} DNA bases`);
console.log(`All bytes preserved: ${match ? '✓' : '✗'}\n`);
