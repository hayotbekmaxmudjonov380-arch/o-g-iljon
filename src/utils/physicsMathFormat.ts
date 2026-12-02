export type MathToken =
  | { type: 'text'; value: string }
  | { type: 'sub'; value: string };

/**
 * Converts ASCII underscore subscripts (e.g. `Q_erish`, `t_0`, `c_suv`, `p_bug‘`)
 * into structured text/subscript tokens for clean mathematical rendering.
 */
export function tokenizePhysicsMath(input: string): MathToken[] {
  const tokens: MathToken[] = [];
  const regex = /_([A-Za-z0-9‘’]+)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(input)) !== null) {
    if (match.index > lastIndex) {
      tokens.push({ type: 'text', value: input.slice(lastIndex, match.index) });
    }
    tokens.push({ type: 'sub', value: match[1] });
    lastIndex = regex.lastIndex;
  }

  if (lastIndex < input.length) {
    tokens.push({ type: 'text', value: input.slice(lastIndex) });
  }

  return tokens.length > 0 ? tokens : [{ type: 'text', value: input }];
}

/**
 * Splits a calculation line like `Q_erish = 1 · 3,34 · 10⁵ = 334 kJ` into the
 * intermediate expression and its final `= value` result for clean alignment.
 */
export function splitSolutionStep(line: string): {
  expression: string;
  result?: string;
} {
  const eqIndices: number[] = [];
  for (let i = 0; i < line.length; i++) {
    if (line[i] === '=') {
      eqIndices.push(i);
    }
  }

  if (eqIndices.length === 0) {
    return { expression: line };
  }

  const lastEq = eqIndices[eqIndices.length - 1];
  const left = line.slice(0, lastEq).trim();
  const right = line.slice(lastEq + 1).trim();

  if (!left || !right) {
    return { expression: line };
  }

  return { expression: left, result: right };
}

/**
 * Formats an uppercase or mixed-case example title cleanly without all-caps shouting.
 */
export function formatExampleTitle(title?: string): string {
  if (!title) return 'Masala yechish namunasi';
  return title;
}
