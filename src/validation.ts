/**
 * Biological Safety Validation
 *
 * Functions for validating DNA sequences meet biological constraints
 * for synthesis, storage, and sequencing.
 */

/**
 * Validate DNA sequence contains only valid bases
 *
 * @param sequence - DNA sequence to validate
 * @returns true if sequence contains only A, C, G, T
 */
export function isValidDNASequence(sequence: string): boolean {
    return /^[ACGT]*$/.test(sequence);
}

/**
 * Calculate GC content percentage (0.0 to 1.0)
 *
 * GC content affects DNA stability and synthesis success:
 * - Optimal range: 40-60% (0.4-0.6)
 * - Too low (<30%): Unstable, weak hybridization
 * - Too high (>70%): Difficult synthesis, secondary structures
 *
 * @param sequence - DNA sequence
 * @returns GC content as decimal (0.0 to 1.0)
 *
 * @example
 * const dna = "ACGTACGT";
 * const gc = calculateGCContent(dna);
 * // Result: 0.5 (50% GC)
 */
export function calculateGCContent(sequence: string): number {
    if (sequence.length === 0) return 0;
    const gcCount = (sequence.match(/[GC]/g) || []).length;
    return gcCount / sequence.length;
}

/**
 * Find homopolymer regions (4+ consecutive same bases)
 *
 * Homopolymers (AAAA, CCCC, GGGG, TTTT) can cause:
 * - Synthesis errors (polymerase slippage)
 * - Sequencing errors (signal dropout)
 * - Storage instability
 *
 * Most synthesis services recommend avoiding homopolymers ≥4bp.
 *
 * @param sequence - DNA sequence
 * @returns Array of homopolymer regions found
 *
 * @example
 * const dna = "ACGTAAAAACGT";
 * const homopolymers = findHomopolymers(dna);
 * // Result: [{sequence: "AAAAA", position: 4, length: 5}]
 */
export function findHomopolymers(sequence: string): Array<{
    sequence: string;
    position: number;
    length: number;
}> {
    const homopolymers: Array<{
        sequence: string;
        position: number;
        length: number;
    }> = [];

    const regex = /([ACGT])\1{3,}/g;
    let match;

    while ((match = regex.exec(sequence)) !== null) {
        homopolymers.push({
            sequence: match[0],
            position: match.index,
            length: match[0].length
        });
    }

    return homopolymers;
}

/**
 * Check if sequence meets biological safety standards
 *
 * Validates sequence against multiple criteria:
 * - Contains only valid bases (A/C/G/T)
 * - GC content in optimal range (40-60%)
 * - No homopolymers (4+ consecutive same base)
 * - Proper length alignment (divisible by 4 for U32)
 *
 * @param sequence - DNA sequence to validate
 * @param options - Validation options
 * @returns Validation result with errors, warnings, and metrics
 *
 * @example
 * const result = validateBiologicalSafety("ACGTACGT");
 * if (!result.isValid) {
 *   console.error("Errors:", result.errors);
 * }
 * if (result.warnings.length > 0) {
 *   console.warn("Warnings:", result.warnings);
 * }
 */
export function validateBiologicalSafety(
    sequence: string,
    options: {
        requireU32Alignment?: boolean;
        gcContentMin?: number;
        gcContentMax?: number;
        maxHomopolymerLength?: number;
    } = {}
): {
    isValid: boolean;
    errors: string[];
    warnings: string[];
    metrics: {
        gcContent: number;
        homopolymerCount: number;
        longestHomopolymer: number;
        length: number;
        isAligned: boolean;
    };
} {
    const {
        requireU32Alignment = true,
        gcContentMin = 0.4,
        gcContentMax = 0.6,
        maxHomopolymerLength = 3
    } = options;

    const errors: string[] = [];
    const warnings: string[] = [];

    // Check valid bases
    if (!isValidDNASequence(sequence)) {
        errors.push('Sequence contains invalid bases (only A, C, G, T allowed)');
    }

    // Calculate metrics
    const gcContent = calculateGCContent(sequence);
    const homopolymers = findHomopolymers(sequence);
    const longestHomopolymer = homopolymers.length > 0
        ? Math.max(...homopolymers.map(h => h.length))
        : 0;
    const isAligned = sequence.length % 4 === 0;

    // Check GC content
    if (gcContent < gcContentMin || gcContent > gcContentMax) {
        const percentage = (gcContent * 100).toFixed(1);
        const optimalRange = `${gcContentMin * 100}-${gcContentMax * 100}%`;
        warnings.push(
            `GC content ${percentage}% outside optimal range (${optimalRange}). ` +
            'May affect synthesis efficiency.'
        );
    }

    // Check homopolymers
    if (longestHomopolymer > maxHomopolymerLength) {
        warnings.push(
            `Found homopolymer of length ${longestHomopolymer} ` +
            `(max recommended: ${maxHomopolymerLength}). ` +
            'May cause synthesis or sequencing errors.'
        );
    }

    // Check alignment
    if (requireU32Alignment && !isAligned) {
        errors.push(
            `Sequence length ${sequence.length} not divisible by 4 (U32 alignment required)`
        );
    }

    return {
        isValid: errors.length === 0,
        errors,
        warnings,
        metrics: {
            gcContent,
            homopolymerCount: homopolymers.length,
            longestHomopolymer,
            length: sequence.length,
            isAligned
        }
    };
}
