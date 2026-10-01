/**
 * 96% Certification Gate & Rigorous Held-Out Evaluation
 *
 * OWNER GOAL: Every model CROCPLUS builds must be verified and certified
 * with a strictly measured score on a held-out test set.
 *
 * Certified requirement:
 * - Held-out F1 >= 96%
 * - Exact Match >= 85%
 * - Valid Words >= 90%
 * - Zero repetition loops
 * - Held-out cases >= 10
 *
 * If no test set is provided -> verdict: "unverified" (NEVER a guessed score).
 */

export interface TestCase {
  prompt: string;
  expected: string;
}

export interface CertificationMetrics {
  score: number; // 0 - 100 measured
  verdict: 'certified' | 'good' | 'experimental' | 'unverified';
  heldOutCount: number;
  wordF1: number; // 0 - 100
  exactMatch: number; // 0 - 100
  validWordsPct: number; // 0 - 100
  hasRepetitionLoop: boolean;
  missingChecks: string[];
  testedAt: string;
}

export function computeWordF1(prediction: string, target: string): number {
  const norm = (s: string) =>
    s
      .toLowerCase()
      .replace(/[^\w\s\u0900-\u097F]/g, ' ')
      .trim()
      .split(/\s+/)
      .filter(Boolean);

  const predWords = norm(prediction);
  const targetWords = norm(target);

  if (predWords.length === 0 && targetWords.length === 0) return 100;
  if (predWords.length === 0 || targetWords.length === 0) return 0;

  const targetFreq = new Map<string, number>();
  for (const w of targetWords) {
    targetFreq.set(w, (targetFreq.get(w) || 0) + 1);
  }

  let matches = 0;
  for (const w of predWords) {
    const count = targetFreq.get(w) || 0;
    if (count > 0) {
      matches++;
      targetFreq.set(w, count - 1);
    }
  }

  const precision = matches / predWords.length;
  const recall = matches / targetWords.length;

  if (precision + recall === 0) return 0;
  const f1 = (2 * precision * recall) / (precision + recall);
  return Number((f1 * 100).toFixed(1));
}

export function detectRepetitionLoop(text: string): boolean {
  if (!text || text.length < 20) return false;
  const words = text.trim().split(/\s+/);
  if (words.length < 6) return false;

  // Check 1-gram, 2-gram, 3-gram repetitions
  for (let n = 1; n <= 3; n++) {
    for (let i = 0; i <= words.length - n * 3; i++) {
      const phrase = words.slice(i, i + n).join(' ');
      const nextPhrase = words.slice(i + n, i + 2 * n).join(' ');
      const thirdPhrase = words.slice(i + 2 * n, i + 3 * n).join(' ');
      if (phrase.length > 2 && phrase === nextPhrase && phrase === thirdPhrase) {
        return true;
      }
    }
  }
  return false;
}

export function computeValidWordsPct(text: string): number {
  if (!text || !text.trim()) return 0;
  const words = text.trim().split(/\s+/);
  if (words.length === 0) return 0;

  // Real word checks (alphanumeric or Indic Devanagari script, not pure punctuation or corrupted symbols)
  const validPattern = /^[a-zA-Z0-9_\u0900-\u097F]+$/;
  let validCount = 0;
  for (const w of words) {
    const cleaned = w.replace(/^[.,!?;:'"()]+|[.,!?;:'"()]+$/g, '');
    if (cleaned.length > 0 && validPattern.test(cleaned)) {
      validCount++;
    }
  }

  return Number(((validCount / words.length) * 100).toFixed(1));
}

export function certify(
  predictions: Array<{ prompt: string; expected: string; actual: string }>
): CertificationMetrics {
  const missing: string[] = [];

  if (!predictions || predictions.length === 0) {
    return {
      score: 0,
      verdict: 'unverified',
      heldOutCount: 0,
      wordF1: 0,
      exactMatch: 0,
      validWordsPct: 0,
      hasRepetitionLoop: false,
      missingChecks: ['No held-out test examples evaluated (never guess a score)'],
      testedAt: new Date().toISOString(),
    };
  }

  const total = predictions.length;
  let exactMatchCount = 0;
  let totalF1 = 0;
  let totalValidPct = 0;
  let repetitionDetected = false;

  for (const item of predictions) {
    const f1 = computeWordF1(item.actual, item.expected);
    totalF1 += f1;

    if (item.actual.trim().toLowerCase() === item.expected.trim().toLowerCase()) {
      exactMatchCount++;
    }

    const validPct = computeValidWordsPct(item.actual);
    totalValidPct += validPct;

    if (detectRepetitionLoop(item.actual)) {
      repetitionDetected = true;
    }
  }

  const avgF1 = Number((totalF1 / total).toFixed(1));
  const exactMatchPct = Number(((exactMatchCount / total) * 100).toFixed(1));
  const avgValidWords = Number((totalValidPct / total).toFixed(1));

  // Determine gate requirements
  if (total < 10) {
    missing.push(`Held-out test set size is ${total} (minimum 10 required for certification)`);
  }
  if (avgF1 < 96.0) {
    missing.push(`Word F1 is ${avgF1}% (required: >= 96.0%)`);
  }
  if (exactMatchPct < 85.0) {
    missing.push(`Exact Match is ${exactMatchPct}% (required: >= 85.0%)`);
  }
  if (avgValidWords < 90.0) {
    missing.push(`Valid Words is ${avgValidWords}% (required: >= 90.0%)`);
  }
  if (repetitionDetected) {
    missing.push('Repetition loop detected in model output');
  }

  // Combined score (weighted: 50% F1 + 35% Exact Match + 15% Valid Words)
  const compositeScore = Number(
    (avgF1 * 0.5 + exactMatchPct * 0.35 + avgValidWords * 0.15).toFixed(1)
  );

  let verdict: CertificationMetrics['verdict'] = 'experimental';
  if (missing.length === 0) {
    verdict = 'certified';
  } else if (avgF1 >= 80 && exactMatchPct >= 65 && !repetitionDetected) {
    verdict = 'good';
  } else if (avgF1 < 50 || repetitionDetected) {
    verdict = 'experimental';
  }

  return {
    score: compositeScore,
    verdict,
    heldOutCount: total,
    wordF1: avgF1,
    exactMatch: exactMatchPct,
    validWordsPct: avgValidWords,
    hasRepetitionLoop: repetitionDetected,
    missingChecks: missing,
    testedAt: new Date().toISOString(),
  };
}
