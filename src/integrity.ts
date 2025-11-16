/**
 * Data Integrity and Checksums
 *
 * CRC32 checksums for error detection in DNA storage/synthesis.
 */

/**
 * Calculate CRC32 checksum using IEEE 802.3 polynomial
 *
 * Used for error detection in DNA storage applications.
 * The CRC32 algorithm can detect:
 * - Single-bit errors
 * - Burst errors up to 32 bits
 * - Most multi-bit errors
 *
 * False positive rate: ~1 in 4.3 billion
 *
 * @param data - String or bytes to checksum
 * @returns 32-bit checksum as unsigned integer
 *
 * @example
 * const data = new TextEncoder().encode("test");
 * const checksum = calculateCRC32(data);
 * // Result: 3632233996 (0xD87F7E0C)
 */
export function calculateCRC32(data: string | Uint8Array): number {
    const bytes = typeof data === 'string' ? new TextEncoder().encode(data) : data;
    let crc = 0xFFFFFFFF;

    for (const byte of bytes) {
        crc ^= byte;
        for (let i = 0; i < 8; i++) {
            crc = (crc >>> 1) ^ (crc & 1 ? 0xEDB88320 : 0);
        }
    }

    return (crc ^ 0xFFFFFFFF) >>> 0; // Unsigned 32-bit
}

/**
 * Encode data with embedded checksum
 *
 * Format: [4 bytes checksum][data bytes]
 *
 * The checksum is prepended to the data so it can be verified during decoding.
 *
 * @param data - Bytes to encode with checksum
 * @returns Combined checksum + data bytes
 *
 * @example
 * const data = new TextEncoder().encode("test");
 * const withChecksum = encodeWithChecksum(data);
 * // Result: 8 bytes total (4 checksum + 4 data)
 */
export function encodeWithChecksum(data: Uint8Array): Uint8Array {
    const checksum = calculateCRC32(data);

    // Create buffer with checksum + data
    const result = new Uint8Array(4 + data.length);

    // Write checksum (big-endian)
    const view = new DataView(result.buffer);
    view.setUint32(0, checksum, false);

    // Copy data
    result.set(data, 4);

    return result;
}

/**
 * Decode and verify checksum
 *
 * Extracts data and validates the embedded checksum.
 *
 * @param bytes - Bytes with embedded checksum
 * @returns Object with data and validation result
 * @throws {Error} If input is too short to contain checksum
 *
 * @example
 * const { data, checksumValid } = decodeWithChecksum(bytes);
 * if (!checksumValid) {
 *   console.error("Data corruption detected!");
 * }
 */
export function decodeWithChecksum(bytes: Uint8Array): {
    data: Uint8Array;
    checksumValid: boolean;
    expectedChecksum: number;
    actualChecksum: number;
} {
    if (bytes.length < 4) {
        throw new Error('Input too short to contain checksum');
    }

    // Read checksum (big-endian)
    const view = new DataView(bytes.buffer, bytes.byteOffset);
    const expectedChecksum = view.getUint32(0, false);

    // Extract data
    const data = bytes.slice(4);

    // Calculate actual checksum
    const actualChecksum = calculateCRC32(data);

    return {
        data,
        checksumValid: expectedChecksum === actualChecksum,
        expectedChecksum,
        actualChecksum
    };
}
