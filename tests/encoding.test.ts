import { describe, it, expect } from 'vitest';
import {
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
} from '../src/encoding';

describe('bytesToDNA', () => {
    it('should encode all zeros correctly', () => {
        const bytes = new Uint8Array([0b00000000]);
        expect(bytesToDNA(bytes)).toBe('AAAA');
    });

    it('should encode all ones correctly', () => {
        const bytes = new Uint8Array([0b11111111]); // 255
        expect(bytesToDNA(bytes)).toBe('TTTT');
    });

    it('should encode all 2-bit combinations', () => {
        const bytes = new Uint8Array([0b00011011]); // 27 = 00 01 10 11
        expect(bytesToDNA(bytes)).toBe('ACGT');
    });

    it('should handle empty input', () => {
        const bytes = new Uint8Array([]);
        expect(bytesToDNA(bytes)).toBe('');
    });

    it('should produce 4 bases per byte', () => {
        const bytes = new Uint8Array([1, 2, 3, 4, 5]);
        const dna = bytesToDNA(bytes);
        expect(dna.length).toBe(20);
    });

    it('should encode ASCII "Hi"', () => {
        const bytes = new Uint8Array([72, 105]); // "Hi"
        const dna = bytesToDNA(bytes);
        expect(dna).toBe('CAGACGGC'); // H=72, i=105
    });
});

describe('dnaToBytes', () => {
    it('should decode AAAA to zero', () => {
        const bytes = dnaToBytes('AAAA');
        expect(bytes).toEqual(new Uint8Array([0]));
    });

    it('should decode TTTT to 255', () => {
        const bytes = dnaToBytes('TTTT');
        expect(bytes).toEqual(new Uint8Array([255]));
    });

    it('should handle empty input', () => {
        const bytes = dnaToBytes('');
        expect(bytes).toEqual(new Uint8Array([]));
    });

    it('should throw on invalid length', () => {
        expect(() => dnaToBytes('ACG')).toThrow('divisible by 4');
    });

    it('should throw on invalid bases', () => {
        expect(() => dnaToBytes('ACGX')).toThrow('Invalid DNA base');
    });

    it('should preserve position in error message', () => {
        try {
            dnaToBytes('ACGTXCGT');
        } catch (error) {
            expect(error.message).toContain('position 4');
        }
    });
});

describe('Round-trip encoding', () => {
    it('should preserve all byte values', () => {
        const original = new Uint8Array(256);
        for (let i = 0; i < 256; i++) {
            original[i] = i;
        }

        const dna = bytesToDNA(original);
        const decoded = dnaToBytes(dna);

        expect(decoded).toEqual(original);
    });

    it('should preserve random bytes', () => {
        const original = new Uint8Array(100);
        for (let i = 0; i < 100; i++) {
            original[i] = Math.floor(Math.random() * 256);
        }

        const dna = bytesToDNA(original);
        const decoded = dnaToBytes(dna);

        expect(decoded).toEqual(original);
    });
});

describe('stringToDNA / dnaToString', () => {
    it('should encode simple ASCII text', () => {
        const text = 'Hello';
        const dna = stringToDNA(text);
        const decoded = dnaToString(dna);

        expect(decoded).toBe(text);
    });

    it('should handle empty string', () => {
        const text = '';
        const dna = stringToDNA(text);
        const decoded = dnaToString(dna);

        expect(decoded).toBe(text);
        expect(dna).toBe('');
    });

    it('should preserve UTF-8 text', () => {
        const text = "Hello 世界! 🧬";
        const dna = stringToDNA(text);
        const decoded = dnaToString(dna);

        expect(decoded).toBe(text);
    });

    it('should preserve whitespace', () => {
        const text = "line1\nline2\t  line3";
        const dna = stringToDNA(text);
        const decoded = dnaToString(dna);

        expect(decoded).toBe(text);
    });
});

describe('jsonToDNA / dnaToJSON', () => {
    it('should encode simple object', () => {
        const data = { message: "hello", count: 42 };
        const dna = jsonToDNA(data);
        const decoded = dnaToJSON(dna);

        expect(decoded).toEqual(data);
    });

    it('should encode nested structures', () => {
        const data = {
            user: {
                id: 123,
                name: "Alice",
                tags: ["admin", "user"]
            },
            active: true
        };

        const dna = jsonToDNA(data);
        const decoded = dnaToJSON(dna);

        expect(decoded).toEqual(data);
    });

    it('should encode arrays', () => {
        const data = [1, 2, 3, { a: "b" }, "test"];
        const dna = jsonToDNA(data);
        const decoded = dnaToJSON(dna);

        expect(decoded).toEqual(data);
    });

    it('should handle null and undefined', () => {
        const data = { value: null, missing: undefined };
        const dna = jsonToDNA(data);
        const decoded = dnaToJSON(dna);

        // Note: JSON.stringify removes undefined
        expect(decoded).toEqual({ value: null });
    });
});

describe('Hex intermediate encoding', () => {
    it('should encode via hex', () => {
        const bytes = new Uint8Array([255, 0, 128]);
        const dna = bytesToDNAViaHex(bytes);
        const decoded = dnaToBytesViaHex(dna);

        expect(decoded).toEqual(bytes);
    });

    it('should produce longer DNA than direct (2x)', () => {
        const bytes = new Uint8Array([1, 2, 3]);
        const directDNA = bytesToDNA(bytes);
        const hexDNA = bytesToDNAViaHex(bytes);

        // Hex encoding: 3 bytes → 6 hex chars → 6 bytes → 24 DNA bases
        // Direct encoding: 3 bytes → 12 DNA bases
        expect(hexDNA.length).toBeGreaterThan(directDNA.length);
    });

    it('should preserve text via hex', () => {
        const text = "Hello 世界! 🧬";
        const dna = stringToDNAViaHex(text);
        const decoded = dnaToStringViaHex(dna);

        expect(decoded).toBe(text);
    });

    it('should produce valid DNA', () => {
        const bytes = new Uint8Array([255, 0, 128]);
        const dna = bytesToDNAViaHex(bytes);

        expect(/^[ACGT]*$/.test(dna)).toBe(true);
    });
});

describe('Edge cases', () => {
    it('should handle maximum byte value', () => {
        const bytes = new Uint8Array([255]);
        const dna = bytesToDNA(bytes);
        const decoded = dnaToBytes(dna);

        expect(decoded).toEqual(bytes);
    });

    it('should handle long sequences', () => {
        const bytes = new Uint8Array(10000);
        for (let i = 0; i < 10000; i++) {
            bytes[i] = i % 256;
        }

        const dna = bytesToDNA(bytes);
        const decoded = dnaToBytes(dna);

        expect(decoded).toEqual(bytes);
        expect(dna.length).toBe(40000); // 10000 * 4
    });

    it('should handle special JSON characters', () => {
        const data = {
            quote: '"test"',
            backslash: '\\path\\to\\file',
            newline: 'line1\nline2',
            unicode: '🧬'
        };

        const dna = jsonToDNA(data);
        const decoded = dnaToJSON(dna);

        expect(decoded).toEqual(data);
    });
});
