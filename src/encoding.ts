/**
 * DNA Sequence Encoding/Decoding
 *
 * Core utilities for converting binary data to/from DNA sequences using 2-bit encoding.
 * Each byte is encoded as 4 DNA bases: 00=A, 01=C, 10=G, 11=T
 */

/**
 * Convert bytes to DNA sequence using 2-bit encoding
 *
 * Each byte is encoded as 4 DNA bases using the mapping:
 * - 00 → A
 * - 01 → C
 * - 10 → G
 * - 11 → T
 *
 * This encoding ensures:
 * - Deterministic: Same bytes always produce same DNA
 * - Reversible: Can decode back to original bytes
 * - Efficient: 2 bits per base (maximum information density)
 *
 * @param bytes - Input bytes to encode
 * @returns DNA sequence string (A/C/G/T characters)
 *
 * @example
 * const bytes = new Uint8Array([72, 105]); // "Hi"
 * const dna = bytesToDNA(bytes);
 * // Result: "CGACGCAT"
 */
export function bytesToDNA(bytes: Uint8Array): string {
    let dna = '';
    for (const byte of bytes) {
        const binary = byte.toString(2).padStart(8, '0');
        for (let i = 0; i < 8; i += 2) {
            const twoBits = binary.substring(i, i + 2);
            switch (twoBits) {
                case '00': dna += 'A'; break;
                case '01': dna += 'C'; break;
                case '10': dna += 'G'; break;
                case '11': dna += 'T'; break;
            }
        }
    }
    return dna;
}

/**
 * Convert DNA sequence back to bytes
 *
 * Reverses the 2-bit encoding to reconstruct original bytes.
 *
 * @param dna - DNA sequence to decode
 * @returns Original bytes
 * @throws {Error} If DNA length is not divisible by 4
 * @throws {Error} If DNA contains invalid bases (not A/C/G/T)
 *
 * @example
 * const dna = "CGACGCAT";
 * const bytes = dnaToBytes(dna);
 * // Result: Uint8Array([72, 105]) - "Hi"
 */
export function dnaToBytes(dna: string): Uint8Array {
    if (dna.length % 4 !== 0) {
        throw new Error(`DNA sequence length must be divisible by 4, got ${dna.length}`);
    }

    const bytes = new Uint8Array(dna.length / 4);

    for (let i = 0; i < dna.length; i += 4) {
        let byte = 0;

        for (let j = 0; j < 4; j++) {
            const base = dna[i + j];
            let twoBits: number;

            switch (base) {
                case 'A': twoBits = 0b00; break;
                case 'C': twoBits = 0b01; break;
                case 'G': twoBits = 0b10; break;
                case 'T': twoBits = 0b11; break;
                default: throw new Error(`Invalid DNA base: ${base} at position ${i + j}`);
            }

            byte = (byte << 2) | twoBits;
        }

        bytes[i / 4] = byte;
    }

    return bytes;
}

/**
 * Encode text string to DNA
 *
 * Convenience wrapper that handles UTF-8 encoding.
 *
 * @param text - Text string to encode
 * @returns DNA sequence
 *
 * @example
 * const dna = stringToDNA("Hello 🧬");
 * const decoded = dnaToString(dna);
 * // decoded === "Hello 🧬"
 */
export function stringToDNA(text: string): string {
    const bytes = new TextEncoder().encode(text);
    return bytesToDNA(bytes);
}

/**
 * Decode DNA back to text string
 *
 * Convenience wrapper that handles UTF-8 decoding.
 *
 * @param dna - DNA sequence to decode
 * @returns Original text string
 *
 * @example
 * const text = dnaToString("CGACGCAT...");
 */
export function dnaToString(dna: string): string {
    const bytes = dnaToBytes(dna);
    return new TextDecoder().decode(bytes);
}

/**
 * Encode JSON data to DNA
 *
 * Convenience wrapper for encoding JSON objects.
 *
 * @param data - Any JSON-serializable data
 * @returns DNA sequence
 *
 * @example
 * const data = { message: "Hello", count: 42 };
 * const dna = jsonToDNA(data);
 * const decoded = dnaToJSON(dna);
 * // decoded === { message: "Hello", count: 42 }
 */
export function jsonToDNA(data: any): string {
    const json = JSON.stringify(data);
    return stringToDNA(json);
}

/**
 * Decode DNA back to JSON data
 *
 * @param dna - DNA sequence to decode
 * @returns Parsed JSON data
 * @throws {Error} If DNA doesn't contain valid JSON
 */
export function dnaToJSON(dna: string): any {
    const json = dnaToString(dna);
    return JSON.parse(json);
}

/**
 * Encode using hex intermediate encoding (inspired by morse formatter)
 *
 * This strategy converts bytes to hex string first, which:
 * - Reduces alphabet from 256 to 16 characters (0-9, A-F)
 * - Provides more balanced GC content (~50%)
 * - Simplifies debugging (hex is human-readable)
 *
 * Trade-off: 2x DNA length compared to direct encoding
 *
 * @param bytes - Bytes to encode
 * @returns DNA sequence
 *
 * @example
 * const bytes = new Uint8Array([255, 0, 128]);
 * const dna = bytesToDNAViaHex(bytes);
 * // Hex: "FF0080" → DNA encoding of "FF0080"
 */
export function bytesToDNAViaHex(bytes: Uint8Array): string {
    // Convert bytes to hex string
    const hexString = Array.from(bytes)
        .map(b => b.toString(16).padStart(2, '0'))
        .join('')
        .toUpperCase();

    // Encode hex string as UTF-8 bytes, then to DNA
    const hexBytes = new TextEncoder().encode(hexString);
    return bytesToDNA(hexBytes);
}

/**
 * Decode from hex-encoded DNA
 *
 * @param dna - DNA sequence to decode
 * @returns Original bytes
 */
export function dnaToBytesViaHex(dna: string): Uint8Array {
    // Decode DNA to hex string
    const hexBytes = dnaToBytes(dna);
    const hexString = new TextDecoder().decode(hexBytes);

    // Convert hex string back to bytes
    const bytes = new Uint8Array(hexString.length / 2);
    for (let i = 0; i < hexString.length; i += 2) {
        bytes[i / 2] = parseInt(hexString.substring(i, i + 2), 16);
    }

    return bytes;
}

/**
 * Encode text to DNA using hex intermediate encoding
 *
 * @param text - Text to encode
 * @returns DNA sequence
 */
export function stringToDNAViaHex(text: string): string {
    const bytes = new TextEncoder().encode(text);
    return bytesToDNAViaHex(bytes);
}

/**
 * Decode DNA (hex-encoded) back to text
 *
 * @param dna - DNA sequence to decode
 * @returns Original text
 */
export function dnaToStringViaHex(dna: string): string {
    const bytes = dnaToBytesViaHex(dna);
    return new TextDecoder().decode(bytes);
}
