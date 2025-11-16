/**
 * DNA Sequence Formatting Utilities
 *
 * Functions for padding, alignment, and display formatting.
 */

/**
 * Ensure sequence length is divisible by 4 (U32 aligned)
 *
 * U32 alignment ensures sequences can be efficiently stored and processed
 * as 32-bit (4-byte) chunks.
 *
 * Padding uses 'A' bases (00 in binary), which:
 * - Are easily identifiable
 * - Don't affect GC content significantly
 * - Can be trimmed during decoding
 *
 * @param sequence - DNA sequence to align
 * @returns Aligned sequence with padding if needed
 *
 * @example
 * ensureU32Alignment("ACGT");     // "ACGT" (4 bases - already aligned)
 * ensureU32Alignment("ACGTAC");   // "ACGTACAA" (added 2 A's)
 * ensureU32Alignment("ACGTACG");  // "ACGTACGA" (added 1 A)
 */
export function ensureU32Alignment(sequence: string): string {
    const remainder = sequence.length % 4;
    if (remainder === 0) {
        return sequence;
    }

    const padding = 4 - remainder;
    return sequence + 'A'.repeat(padding);
}

/**
 * Remove U32 alignment padding
 *
 * Removes trailing A's that were added for alignment.
 *
 * ⚠️ WARNING: Only use this if you know padding was added!
 * This function cannot distinguish between:
 * - Padding A's (safe to remove)
 * - Data A's (must keep)
 *
 * Best practice: Store original length separately.
 *
 * @param sequence - Aligned DNA sequence
 * @param originalLength - Original sequence length before padding
 * @returns Sequence with padding removed
 *
 * @example
 * const aligned = "ACGTACAA";     // Padded sequence
 * const original = removeU32Padding(aligned, 6);
 * // Result: "ACGTAC"
 */
export function removeU32Padding(sequence: string, originalLength: number): string {
    return sequence.substring(0, originalLength);
}

/**
 * Format DNA sequence for human-readable display
 *
 * Formats sequence with:
 * - Line breaks at specified intervals
 * - Space-separated groups for readability
 * - Optional line numbers
 *
 * @param sequence - DNA sequence to format
 * @param options - Formatting options
 * @returns Formatted string with line breaks and spacing
 *
 * @example
 * const dna = "ACGTACGTACGTACGTACGTACGT";
 * console.log(formatForDisplay(dna, {
 *   lineLength: 16,
 *   groupSize: 4,
 *   showLineNumbers: true
 * }));
 * // Output:
 * // 1: ACGT ACGT ACGT ACGT
 * // 2: ACGT ACGT
 */
export function formatForDisplay(
    sequence: string,
    options: {
        lineLength?: number;
        groupSize?: number;
        showLineNumbers?: boolean;
    } = {}
): string {
    const {
        lineLength = 60,
        groupSize = 10,
        showLineNumbers = false
    } = options;

    const lines: string[] = [];
    let lineNumber = 1;

    for (let i = 0; i < sequence.length; i += lineLength) {
        const line = sequence.substring(i, i + lineLength);

        // Split into groups
        const groups: string[] = [];
        for (let j = 0; j < line.length; j += groupSize) {
            groups.push(line.substring(j, j + groupSize));
        }

        const formattedLine = groups.join(' ');

        if (showLineNumbers) {
            lines.push(`${lineNumber.toString().padStart(3)}: ${formattedLine}`);
            lineNumber++;
        } else {
            lines.push(formattedLine);
        }
    }

    return lines.join('\n');
}

/**
 * Calculate DNA sequence length in bytes
 *
 * Since each base encodes 2 bits, 4 bases = 1 byte.
 *
 * @param sequence - DNA sequence
 * @returns Number of bytes the sequence represents
 *
 * @example
 * sequenceLengthInBytes("ACGTACGT");  // 2 bytes
 */
export function sequenceLengthInBytes(sequence: string): number {
    return Math.floor(sequence.length / 4);
}

/**
 * Calculate theoretical DNA sequence length for given bytes
 *
 * @param byteCount - Number of bytes
 * @returns DNA sequence length in bases
 *
 * @example
 * bytesToSequenceLength(10);  // 40 bases
 */
export function bytesToSequenceLength(byteCount: number): number {
    return byteCount * 4;
}

/**
 * Reverse complement of DNA sequence
 *
 * Useful for:
 * - Biological applications (DNA double helix)
 * - Error checking (sequence symmetry)
 * - Storage optimization
 *
 * Complement rules:
 * - A ↔ T
 * - C ↔ G
 *
 * @param sequence - DNA sequence
 * @returns Reverse complement
 *
 * @example
 * reverseComplement("ACGT");  // "ACGT" (palindrome)
 * reverseComplement("AAAA");  // "TTTT"
 */
export function reverseComplement(sequence: string): string {
    const complement: Record<string, string> = {
        'A': 'T',
        'T': 'A',
        'C': 'G',
        'G': 'C'
    };

    return sequence
        .split('')
        .reverse()
        .map(base => complement[base] || base)
        .join('');
}
