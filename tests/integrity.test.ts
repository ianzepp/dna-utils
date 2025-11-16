import { describe, it, expect } from 'vitest';
import {
    calculateCRC32,
    encodeWithChecksum,
    decodeWithChecksum
} from '../src/integrity';

describe('calculateCRC32', () => {
    it('should calculate known CRC32 values', () => {
        // Test vectors from various sources
        const tests = [
            { input: '', expected: 0 },
            { input: 'a', expected: 0xE8B7BE43 },
            { input: 'abc', expected: 0x352441C2 },
            { input: 'test', expected: 0xD87F7E0C },
            { input: 'Hello, World!', expected: 0xEC4AC3D0 }
        ];

        for (const { input, expected } of tests) {
            const result = calculateCRC32(input);
            expect(result).toBe(expected);
        }
    });

    it('should handle Uint8Array input', () => {
        const bytes = new TextEncoder().encode('test');
        const result = calculateCRC32(bytes);

        expect(result).toBe(0xD87F7E0C);
    });

    it('should produce different checksums for different inputs', () => {
        const checksum1 = calculateCRC32('test1');
        const checksum2 = calculateCRC32('test2');

        expect(checksum1).not.toBe(checksum2);
    });

    it('should be deterministic', () => {
        const input = 'consistent test';
        const checksum1 = calculateCRC32(input);
        const checksum2 = calculateCRC32(input);

        expect(checksum1).toBe(checksum2);
    });

    it('should handle empty input', () => {
        expect(calculateCRC32('')).toBe(0);
        expect(calculateCRC32(new Uint8Array([]))).toBe(0);
    });

    it('should handle all byte values', () => {
        const bytes = new Uint8Array(256);
        for (let i = 0; i < 256; i++) {
            bytes[i] = i;
        }

        const checksum = calculateCRC32(bytes);
        expect(typeof checksum).toBe('number');
        expect(checksum).toBeGreaterThan(0);
    });
});

describe('encodeWithChecksum', () => {
    it('should prepend 4-byte checksum', () => {
        const data = new TextEncoder().encode('test');
        const result = encodeWithChecksum(data);

        expect(result.length).toBe(4 + data.length);
    });

    it('should encode checksum in big-endian', () => {
        const data = new TextEncoder().encode('test');
        const result = encodeWithChecksum(data);

        // Read checksum (first 4 bytes)
        const view = new DataView(result.buffer);
        const checksum = view.getUint32(0, false);

        expect(checksum).toBe(calculateCRC32(data));
    });

    it('should preserve original data after checksum', () => {
        const data = new TextEncoder().encode('test');
        const result = encodeWithChecksum(data);

        // Data should be at offset 4
        const extractedData = result.slice(4);
        expect(extractedData).toEqual(data);
    });
});

describe('decodeWithChecksum', () => {
    it('should validate correct checksum', () => {
        const data = new TextEncoder().encode('test');
        const encoded = encodeWithChecksum(data);
        const decoded = decodeWithChecksum(encoded);

        expect(decoded.checksumValid).toBe(true);
        expect(decoded.data).toEqual(data);
    });

    it('should detect corrupted data', () => {
        const data = new TextEncoder().encode('test');
        const encoded = encodeWithChecksum(data);

        // Corrupt the data (not the checksum)
        encoded[5] ^= 0xFF; // Flip bits in data

        const decoded = decodeWithChecksum(encoded);

        expect(decoded.checksumValid).toBe(false);
    });

    it('should detect corrupted checksum', () => {
        const data = new TextEncoder().encode('test');
        const encoded = encodeWithChecksum(data);

        // Corrupt the checksum
        encoded[0] ^= 0xFF;

        const decoded = decodeWithChecksum(encoded);

        expect(decoded.checksumValid).toBe(false);
    });

    it('should throw on too-short input', () => {
        const tooShort = new Uint8Array([1, 2, 3]);

        expect(() => decodeWithChecksum(tooShort)).toThrow('too short');
    });

    it('should return expected and actual checksums', () => {
        const data = new TextEncoder().encode('test');
        const encoded = encodeWithChecksum(data);
        const decoded = decodeWithChecksum(encoded);

        expect(decoded.expectedChecksum).toBe(decoded.actualChecksum);
        expect(decoded.expectedChecksum).toBe(calculateCRC32(data));
    });
});

describe('Round-trip with checksum', () => {
    it('should preserve data through encode/decode', () => {
        const original = new TextEncoder().encode('Hello, World!');
        const encoded = encodeWithChecksum(original);
        const { data, checksumValid } = decodeWithChecksum(encoded);

        expect(checksumValid).toBe(true);
        expect(data).toEqual(original);
    });

    it('should handle empty data', () => {
        const original = new Uint8Array([]);
        const encoded = encodeWithChecksum(original);
        const { data, checksumValid } = decodeWithChecksum(encoded);

        expect(checksumValid).toBe(true);
        expect(data).toEqual(original);
    });

    it('should handle large data', () => {
        const original = new Uint8Array(10000);
        for (let i = 0; i < 10000; i++) {
            original[i] = i % 256;
        }

        const encoded = encodeWithChecksum(original);
        const { data, checksumValid } = decodeWithChecksum(encoded);

        expect(checksumValid).toBe(true);
        expect(data).toEqual(original);
    });
});
