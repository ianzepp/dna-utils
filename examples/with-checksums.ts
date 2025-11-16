/**
 * Using DNA Utils with Checksum Validation
 */

import {
    encodeWithChecksum,
    decodeWithChecksum,
    bytesToDNA,
    dnaToBytes,
    calculateCRC32
} from '../src/index.js';

console.log('=== DNA Encoding with Checksum Examples ===\n');

// Example 1: Basic checksum usage
console.log('Example 1: Encode with Checksum');
const data1 = new TextEncoder().encode("Important data that needs verification");
const withChecksum1 = encodeWithChecksum(data1);
const dna1 = bytesToDNA(withChecksum1);

console.log(`Original data: ${data1.length} bytes`);
console.log(`With checksum: ${withChecksum1.length} bytes (+4 for CRC32)`);
console.log(`DNA sequence: ${dna1.length} bases`);
console.log(`Checksum: 0x${calculateCRC32(data1).toString(16).toUpperCase()}\n`);

// Example 2: Verify intact data
console.log('Example 2: Verify Intact Data');
const bytes2 = dnaToBytes(dna1);
const result2 = decodeWithChecksum(bytes2);

console.log(`Checksum valid: ${result2.checksumValid ? '✓' : '✗'}`);
console.log(`Data length: ${result2.data.length} bytes`);
console.log(`Decoded text: "${new TextDecoder().decode(result2.data)}"\n`);

// Example 3: Detect corruption
console.log('Example 3: Detect Data Corruption');
const withChecksum3 = encodeWithChecksum(data1);
const dna3 = bytesToDNA(withChecksum3);
const corrupted3 = dnaToBytes(dna3);

// Corrupt one byte (not the checksum)
corrupted3[5] ^= 0xFF;

const result3 = decodeWithChecksum(corrupted3);

console.log(`Checksum valid: ${result3.checksumValid ? '✓' : '✗'}`);
console.log(`Expected checksum: 0x${result3.expectedChecksum.toString(16).toUpperCase()}`);
console.log(`Actual checksum:   0x${result3.actualChecksum.toString(16).toUpperCase()}`);
console.log(`Corruption detected: ${!result3.checksumValid ? '✓' : '✗'}\n`);

// Example 4: JSON with checksum
console.log('Example 4: JSON Data with Checksum');
const jsonData = {
    transaction: {
        id: "tx-12345",
        amount: 99.99,
        currency: "USD",
        timestamp: Date.now()
    }
};

const jsonBytes = new TextEncoder().encode(JSON.stringify(jsonData));
const withChecksum4 = encodeWithChecksum(jsonBytes);
const dna4 = bytesToDNA(withChecksum4);

console.log('Original JSON:', JSON.stringify(jsonData, null, 2));
console.log(`JSON size: ${jsonBytes.length} bytes`);
console.log(`With checksum: ${withChecksum4.length} bytes`);
console.log(`DNA sequence: ${dna4.length} bases`);

// Verify
const decoded4 = decodeWithChecksum(dnaToBytes(dna4));
const decodedJson = JSON.parse(new TextDecoder().decode(decoded4.data));

console.log(`Checksum valid: ${decoded4.checksumValid ? '✓' : '✗'}`);
console.log('Decoded JSON:', JSON.stringify(decodedJson, null, 2));
console.log(`Match: ${JSON.stringify(jsonData) === JSON.stringify(decodedJson) ? '✓' : '✗'}\n`);
