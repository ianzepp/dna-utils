import { describe, it, expect } from 'vitest';
import {
    isValidDNASequence,
    calculateGCContent,
    findHomopolymers,
    validateBiologicalSafety
} from '../src/validation';

describe('isValidDNASequence', () => {
    it('should accept valid sequences', () => {
        expect(isValidDNASequence('ACGT')).toBe(true);
        expect(isValidDNASequence('AAAA')).toBe(true);
        expect(isValidDNASequence('CGCGCGCG')).toBe(true);
        expect(isValidDNASequence('')).toBe(true);
    });

    it('should reject invalid bases', () => {
        expect(isValidDNASequence('ACGX')).toBe(false);
        expect(isValidDNASequence('acgt')).toBe(false); // lowercase
        expect(isValidDNASequence('ACGT123')).toBe(false);
        expect(isValidDNASequence('ACG-TT')).toBe(false);
    });
});

describe('calculateGCContent', () => {
    it('should calculate 0% for all AT', () => {
        expect(calculateGCContent('AAAA')).toBe(0);
        expect(calculateGCContent('ATATATAT')).toBe(0);
    });

    it('should calculate 100% for all GC', () => {
        expect(calculateGCContent('GGGG')).toBe(1);
        expect(calculateGCContent('GCGCGCGC')).toBe(1);
    });

    it('should calculate 50% for balanced', () => {
        expect(calculateGCContent('ACGT')).toBe(0.5);
        expect(calculateGCContent('ACGTACGT')).toBe(0.5);
    });

    it('should handle empty sequence', () => {
        expect(calculateGCContent('')).toBe(0);
    });

    it('should calculate correct percentage', () => {
        expect(calculateGCContent('ACCCGT')).toBeCloseTo(0.666, 2); // 4/6 = 66.6%
        expect(calculateGCContent('ATGC')).toBe(0.5); // 2/4 = 50%
    });
});

describe('findHomopolymers', () => {
    it('should find AAAA', () => {
        const result = findHomopolymers('ACGTAAAAACGT');

        expect(result).toHaveLength(1);
        expect(result[0]).toEqual({
            sequence: 'AAAAA',
            position: 4,
            length: 5
        });
    });

    it('should find multiple homopolymers', () => {
        const result = findHomopolymers('AAAACGTCCCCACGTGGGG');

        expect(result).toHaveLength(3);
        expect(result[0].sequence).toBe('AAAA');
        expect(result[1].sequence).toBe('CCCC');
        expect(result[2].sequence).toBe('GGGG');
    });

    it('should not find 3bp runs', () => {
        const result = findHomopolymers('AAACGTCCCACGTGGG');

        expect(result).toHaveLength(0);
    });

    it('should find long homopolymers', () => {
        const result = findHomopolymers('ACGTAAAAAAAAACGT');

        expect(result).toHaveLength(1);
        expect(result[0].length).toBe(9);
    });

    it('should handle empty sequence', () => {
        const result = findHomopolymers('');

        expect(result).toHaveLength(0);
    });

    it('should handle no homopolymers', () => {
        const result = findHomopolymers('ACGTACGTACGT');

        expect(result).toHaveLength(0);
    });
});

describe('validateBiologicalSafety', () => {
    it('should pass for optimal sequence', () => {
        const result = validateBiologicalSafety('ACGTACGT');

        expect(result.isValid).toBe(true);
        expect(result.errors).toHaveLength(0);
        expect(result.warnings).toHaveLength(0);
        expect(result.metrics.gcContent).toBe(0.5);
        expect(result.metrics.homopolymerCount).toBe(0);
    });

    it('should detect invalid bases', () => {
        const result = validateBiologicalSafety('ACGX');

        expect(result.isValid).toBe(false);
        expect(result.errors).toContainEqual(expect.stringContaining('invalid bases'));
    });

    it('should warn on low GC content', () => {
        const result = validateBiologicalSafety('AAATAAATAAAT'); // 0% GC

        expect(result.warnings.length).toBeGreaterThan(0);
        expect(result.warnings[0]).toContain('GC content');
    });

    it('should warn on high GC content', () => {
        const result = validateBiologicalSafety('GGCGGGCGGGCG'); // 100% GC

        expect(result.warnings.length).toBeGreaterThan(0);
        expect(result.warnings[0]).toContain('GC content');
    });

    it('should warn on homopolymers', () => {
        const result = validateBiologicalSafety('ACGTAAAAACGT');

        expect(result.warnings.length).toBeGreaterThan(0);
        // Should have warnings (either GC content or homopolymer)
        const hasHomopolymerWarning = result.warnings.some(w => w.includes('homopolymer'));
        expect(hasHomopolymerWarning).toBe(true);
    });

    it('should check U32 alignment', () => {
        const result = validateBiologicalSafety('ACGTAC', {
            requireU32Alignment: true
        });

        expect(result.isValid).toBe(false);
        expect(result.errors).toContainEqual(expect.stringContaining('alignment'));
        expect(result.metrics.isAligned).toBe(false);
    });

    it('should allow disabling U32 alignment check', () => {
        const result = validateBiologicalSafety('ACGTAC', {
            requireU32Alignment: false
        });

        expect(result.isValid).toBe(true);
    });

    it('should allow custom GC content range', () => {
        const result = validateBiologicalSafety('AAATAAATAAAT', {
            gcContentMin: 0,
            gcContentMax: 0.2
        });

        expect(result.warnings).toHaveLength(0);
    });

    it('should allow custom homopolymer threshold', () => {
        const result = validateBiologicalSafety('ACGTAAAAAACGT', {
            maxHomopolymerLength: 10,
            gcContentMin: 0.3,  // Allow lower GC content to avoid GC warning
            gcContentMax: 0.7
        });

        // Filter out non-homopolymer warnings
        const homopolymerWarnings = result.warnings.filter(w => w.includes('homopolymer'));
        expect(homopolymerWarnings).toHaveLength(0);
    });

    it('should calculate all metrics', () => {
        const result = validateBiologicalSafety('ACGTAAAAACGT');

        // ACGTAAAAACGT = 4 GC bases out of 12 total = 0.333...
        expect(result.metrics.gcContent).toBeCloseTo(0.333, 2);
        expect(result.metrics.homopolymerCount).toBe(1);
        expect(result.metrics.longestHomopolymer).toBe(5);
        expect(result.metrics.length).toBe(12);
        expect(result.metrics.isAligned).toBe(true);
    });
});
