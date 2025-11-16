/**
 * DNA Utils
 *
 * Utilities for encoding/decoding binary data as DNA sequences.
 *
 * @packageDocumentation
 */

// Core encoding/decoding
export {
    bytesToDNA,
    dnaToBytes,
    stringToDNA,
    dnaToString,
    jsonToDNA,
    dnaToJSON,
    bytesToDNAViaHex,
    dnaToBytesViaHex,
    stringToDNAViaHex,
    dnaToStringViaHex
} from './encoding.js';

// Integrity & checksums
export {
    calculateCRC32,
    encodeWithChecksum,
    decodeWithChecksum
} from './integrity.js';

// Biological validation
export {
    isValidDNASequence,
    calculateGCContent,
    findHomopolymers,
    validateBiologicalSafety
} from './validation.js';

// Formatting utilities
export {
    ensureU32Alignment,
    removeU32Padding,
    formatForDisplay,
    sequenceLengthInBytes,
    bytesToSequenceLength,
    reverseComplement
} from './formatting.js';
