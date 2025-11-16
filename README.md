# DNA Utils

Utilities for encoding/decoding binary data as DNA sequences with biological safety validation.

## Features

- **Zero dependencies** - Pure TypeScript implementation
- **100% test coverage** - Comprehensive test suite
- **Biologically safe** - GC content optimization, homopolymer detection
- **Multiple strategies** - Direct encoding, hex intermediate, with/without checksums
- **Type-safe** - Full TypeScript support with type definitions
- **Fast** - Optimized for performance
- **Well-documented** - Extensive JSDoc comments and examples

## Installation

### Via npm (when published)
```bash
npm install @ianzepp/dna-utils
```

### Via GitHub (for now)
```bash
npm install github:ianzepp/dna-utils
```

Or in `package.json`:
```json
{
  "dependencies": {
    "@ianzepp/dna-utils": "github:ianzepp/dna-utils"
  }
}
```

## Quick Start

```typescript
import { stringToDNA, dnaToString } from '@ianzepp/dna-utils';

// Encode text to DNA
const dna = stringToDNA("Hello, World!");
// Result: "CGACGCATGCAT..." (DNA sequence)

// Decode DNA back to text
const text = dnaToString(dna);
// Result: "Hello, World!"
```

## Usage Examples

### Basic Encoding/Decoding

```typescript
import { bytesToDNA, dnaToBytes } from '@ianzepp/dna-utils';

// Encode bytes
const bytes = new Uint8Array([72, 101, 108, 108, 111]); // "Hello"
const dna = bytesToDNA(bytes);

// Decode back to bytes
const decoded = dnaToBytes(dna);
// decoded === bytes
```

### JSON Encoding

```typescript
import { jsonToDNA, dnaToJSON } from '@ianzepp/dna-utils';

const data = {
    success: true,
    user: { id: 42, name: "Alice" },
    tags: ["admin", "user"]
};

// Encode JSON to DNA
const dna = jsonToDNA(data);

// Decode DNA back to JSON
const decoded = dnaToJSON(dna);
// decoded === data
```

### With Checksum Validation

```typescript
import {
    encodeWithChecksum,
    decodeWithChecksum,
    bytesToDNA,
    dnaToBytes
} from '@ianzepp/dna-utils';

// Encode data with checksum
const data = new TextEncoder().encode("Important data");
const dataWithChecksum = encodeWithChecksum(data);
const dna = bytesToDNA(dataWithChecksum);

// Decode and verify checksum
const bytes = dnaToBytes(dna);
const { data: decoded, checksumValid } = decodeWithChecksum(bytes);

if (!checksumValid) {
    throw new Error("Data corruption detected!");
}
```

### Hex Intermediate Encoding

For better GC content balance (inspired by morse code formatter):

```typescript
import { stringToDNAViaHex, dnaToStringViaHex } from '@ianzepp/dna-utils';

const text = "Hello 世界! 🧬";

// Encode via hex (better GC balance, 2x length)
const dna = stringToDNAViaHex(text);

// Decode from hex-encoded DNA
const decoded = dnaToStringViaHex(dna);
// decoded === text
```

### Biological Safety Validation

```typescript
import {
    stringToDNA,
    validateBiologicalSafety,
    ensureU32Alignment
} from '@ianzepp/dna-utils';

const text = "Some data to encode";
let dna = stringToDNA(text);

// Ensure U32 alignment (length divisible by 4)
dna = ensureU32Alignment(dna);

// Validate biological safety
const validation = validateBiologicalSafety(dna);

if (!validation.isValid) {
    console.error("Errors:", validation.errors);
}

if (validation.warnings.length > 0) {
    console.warn("Warnings:", validation.warnings);
}

console.log("Metrics:", validation.metrics);
// {
//   gcContent: 0.52,           // 52% GC content (optimal: 40-60%)
//   homopolymerCount: 0,       // No homopolymers (good!)
//   longestHomopolymer: 0,
//   length: 76,
//   isAligned: true            // Divisible by 4
// }
```

### Display Formatting

```typescript
import { formatForDisplay } from '@ianzepp/dna-utils';

const dna = "ACGTACGTACGTACGTACGTACGTACGTACGT";

console.log(formatForDisplay(dna, {
    lineLength: 16,
    groupSize: 4,
    showLineNumbers: true
}));

// Output:
//   1: ACGT ACGT ACGT ACGT
//   2: ACGT ACGT ACGT ACGT
```

## API Reference

### Encoding/Decoding

#### `bytesToDNA(bytes: Uint8Array): string`
Convert bytes to DNA using 2-bit encoding (00=A, 01=C, 10=G, 11=T).

#### `dnaToBytes(dna: string): Uint8Array`
Convert DNA sequence back to bytes.

#### `stringToDNA(text: string): string`
Encode text string to DNA (UTF-8).

#### `dnaToString(dna: string): string`
Decode DNA back to text string.

#### `jsonToDNA(data: any): string`
Encode JSON data to DNA.

#### `dnaToJSON(dna: string): any`
Decode DNA back to JSON data.

### Hex Intermediate Encoding

#### `bytesToDNAViaHex(bytes: Uint8Array): string`
Encode bytes to DNA via hex intermediate (better GC balance, 2x length).

#### `dnaToBytesViaHex(dna: string): Uint8Array`
Decode hex-encoded DNA back to bytes.

#### `stringToDNAViaHex(text: string): string`
Encode text via hex intermediate.

#### `dnaToStringViaHex(dna: string): string`
Decode hex-encoded DNA to text.

### Integrity & Checksums

#### `calculateCRC32(data: string | Uint8Array): number`
Calculate CRC32 checksum using IEEE 802.3 polynomial.

#### `encodeWithChecksum(data: Uint8Array): Uint8Array`
Prepend CRC32 checksum to data (4 bytes + data).

#### `decodeWithChecksum(bytes: Uint8Array): { data, checksumValid, expectedChecksum, actualChecksum }`
Extract and verify embedded checksum.

### Biological Validation

#### `isValidDNASequence(sequence: string): boolean`
Check if sequence contains only valid bases (A/C/G/T).

#### `calculateGCContent(sequence: string): number`
Calculate GC content percentage (0.0 to 1.0). Optimal: 0.4-0.6.

#### `findHomopolymers(sequence: string): Array<{sequence, position, length}>`
Find homopolymer regions (4+ consecutive same bases).

#### `validateBiologicalSafety(sequence: string, options?): { isValid, errors, warnings, metrics }`
Comprehensive biological safety validation.

### Formatting Utilities

#### `ensureU32Alignment(sequence: string): string`
Pad sequence to length divisible by 4 (adds A bases).

#### `removeU32Padding(sequence: string, originalLength: number): string`
Remove alignment padding.

#### `formatForDisplay(sequence: string, options?): string`
Format DNA for human-readable display with line breaks and spacing.

#### `sequenceLengthInBytes(sequence: string): number`
Calculate byte count represented by DNA sequence.

#### `bytesToSequenceLength(byteCount: number): number`
Calculate DNA length needed for given bytes.

#### `reverseComplement(sequence: string): string`
Calculate reverse complement (A↔T, C↔G).

## Encoding Details

### 2-Bit Encoding

Each byte is encoded as 4 DNA bases:
- `00` → `A`
- `01` → `C`
- `10` → `G`
- `11` → `T`

Example:
```
Byte: 72 (ASCII 'H')
Binary: 01001000
DNA: CGAC (01 00 10 00)
```

### Direct vs Hex Encoding

**Direct encoding:**
- Bytes → DNA directly
- Most compact (1 byte = 4 bases)
- GC content depends on data

**Hex encoding:**
- Bytes → Hex string → DNA
- 2x DNA length (1 byte = 8 bases)
- More balanced GC content (~50%)
- Easier to debug (hex is human-readable)

## Biological Safety

### GC Content
- **Optimal:** 40-60%
- **Too low (<30%):** Weak hybridization, unstable
- **Too high (>70%):** Synthesis difficulty, secondary structures

### Homopolymers
Runs of 4+ identical bases (AAAA, CCCC, GGGG, TTTT) can cause:
- Polymerase slippage during synthesis
- Signal dropout during sequencing
- Storage instability

Most synthesis services recommend avoiding homopolymers ≥4bp.

### U32 Alignment
Sequences with length divisible by 4 can be efficiently stored and processed as 32-bit chunks.

## Testing

```bash
# Run tests
npm test

# Run tests with coverage
npm run test:coverage

# Watch mode
npm run test:watch
```

## Building

```bash
# Build TypeScript
npm run build

# Type check
npm run typecheck
```

## Use Cases

### API Formatters
```typescript
// monk-api DNA formatter
export const DnaFormatter = {
    encode(data: any): string {
        return jsonToDNA(data);
    },
    decode(dna: string): any {
        return dnaToJSON(dna);
    },
    contentType: 'text/plain; charset=utf-8'
};
```

### DNA Data Storage
```typescript
import { encodeWithChecksum, validateBiologicalSafety } from '@ianzepp/dna-utils';

// Encode with error detection
const data = new TextEncoder().encode(jsonString);
const dataWithChecksum = encodeWithChecksum(data);
const dna = bytesToDNA(dataWithChecksum);

// Validate for synthesis
const validation = validateBiologicalSafety(dna);
if (validation.metrics.gcContent < 0.4 || validation.metrics.gcContent > 0.6) {
    console.warn("GC content outside optimal range for synthesis");
}
```

### Educational/Research
Perfect for demonstrating:
- Information encoding in biological systems
- Error detection with checksums
- Biological constraints in synthetic biology

## License

MIT

## Contributing

Issues and pull requests welcome at https://github.com/ianzepp/dna-utils

## Credits

Inspired by:
- [ts-to-dna](https://github.com/ianzepp/ts-to-dna) - Original TypeScript DNA encoder
- monk-api morse formatter - Hex intermediate encoding strategy
