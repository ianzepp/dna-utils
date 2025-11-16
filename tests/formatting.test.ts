import { describe, it, expect } from 'vitest';
import {
    ensureU32Alignment,
    removeU32Padding,
    formatForDisplay,
    sequenceLengthInBytes,
    bytesToSequenceLength,
    reverseComplement
} from '../src/formatting';

describe('ensureU32Alignment', () => {
    it('should not modify already aligned sequence', () => {
        expect(ensureU32Alignment('ACGT')).toBe('ACGT');
        expect(ensureU32Alignment('ACGTACGT')).toBe('ACGTACGT');
    });

    it('should add 1 padding base', () => {
        expect(ensureU32Alignment('ACGTACG')).toBe('ACGTACGA');
    });

    it('should add 2 padding bases', () => {
        expect(ensureU32Alignment('ACGTAC')).toBe('ACGTACAA');
    });

    it('should add 3 padding bases', () => {
        expect(ensureU32Alignment('ACGTA')).toBe('ACGTAAAA');
    });

    it('should handle empty sequence', () => {
        expect(ensureU32Alignment('')).toBe('');
    });
});

describe('removeU32Padding', () => {
    it('should remove padding correctly', () => {
        const padded = 'ACGTACAA';
        expect(removeU32Padding(padded, 6)).toBe('ACGTAC');
    });

    it('should handle no padding case', () => {
        const original = 'ACGT';
        expect(removeU32Padding(original, 4)).toBe('ACGT');
    });

    it('should handle empty sequence', () => {
        expect(removeU32Padding('', 0)).toBe('');
    });
});

describe('formatForDisplay', () => {
    it('should format with default options', () => {
        const dna = 'ACGTACGTACGTACGT';
        const formatted = formatForDisplay(dna);

        expect(formatted).toContain('ACGTACGTAC GTACGT');
    });

    it('should respect line length', () => {
        const dna = 'ACGTACGTACGTACGTACGTACGT';
        const formatted = formatForDisplay(dna, { lineLength: 8 });

        const lines = formatted.split('\n');
        expect(lines).toHaveLength(3);
        expect(lines[0]).toContain('ACGTACGT');
    });

    it('should respect group size', () => {
        const dna = 'ACGTACGT';
        const formatted = formatForDisplay(dna, { groupSize: 4 });

        expect(formatted).toBe('ACGT ACGT');
    });

    it('should show line numbers', () => {
        const dna = 'ACGTACGTACGTACGTACGTACGT';
        const formatted = formatForDisplay(dna, {
            lineLength: 8,
            showLineNumbers: true
        });

        expect(formatted).toContain('  1:');
        expect(formatted).toContain('  2:');
    });

    it('should handle empty sequence', () => {
        const formatted = formatForDisplay('');

        expect(formatted).toBe('');
    });
});

describe('sequenceLengthInBytes', () => {
    it('should calculate correct byte count', () => {
        expect(sequenceLengthInBytes('ACGT')).toBe(1);
        expect(sequenceLengthInBytes('ACGTACGT')).toBe(2);
        expect(sequenceLengthInBytes('ACGTACGTACGTACGT')).toBe(4);
    });

    it('should handle empty sequence', () => {
        expect(sequenceLengthInBytes('')).toBe(0);
    });

    it('should round down for incomplete bytes', () => {
        expect(sequenceLengthInBytes('ACGTAC')).toBe(1); // 6 bases = 1.5 bytes → 1
    });
});

describe('bytesToSequenceLength', () => {
    it('should calculate correct sequence length', () => {
        expect(bytesToSequenceLength(1)).toBe(4);
        expect(bytesToSequenceLength(2)).toBe(8);
        expect(bytesToSequenceLength(10)).toBe(40);
    });

    it('should handle zero bytes', () => {
        expect(bytesToSequenceLength(0)).toBe(0);
    });
});

describe('reverseComplement', () => {
    it('should complement single bases', () => {
        expect(reverseComplement('A')).toBe('T');
        expect(reverseComplement('T')).toBe('A');
        expect(reverseComplement('C')).toBe('G');
        expect(reverseComplement('G')).toBe('C');
    });

    it('should reverse and complement', () => {
        expect(reverseComplement('ACGT')).toBe('ACGT'); // Palindrome
        expect(reverseComplement('AAAA')).toBe('TTTT');
        expect(reverseComplement('ACGTACGT')).toBe('ACGTACGT'); // Palindrome
    });

    it('should handle non-palindrome sequences', () => {
        expect(reverseComplement('ACG')).toBe('CGT');
        expect(reverseComplement('ATCG')).toBe('CGAT');
    });

    it('should handle empty sequence', () => {
        expect(reverseComplement('')).toBe('');
    });

    it('should be involutory (applying twice returns original)', () => {
        const original = 'ACGTACGT';
        const complement = reverseComplement(original);
        const backToOriginal = reverseComplement(complement);

        expect(backToOriginal).toBe(original);
    });
});
