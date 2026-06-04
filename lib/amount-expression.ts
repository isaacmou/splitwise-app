const ALLOWED_INPUT = /[^0-9.,+\-*/() \s]/g;

export function sanitizeAmountInput(text: string): string {
  return text.replace(ALLOWED_INPUT, '');
}

export function evaluateAmountExpression(input: string): number | null {
  const expr = input.trim().replace(/,/g, '');
  if (!expr) return null;
  if (!/^[\d.\s+\-*/()]+$/.test(expr)) return null;

  try {
    const value = parseExpression(tokenize(expr));
    if (!Number.isFinite(value) || value <= 0) return null;
    return value;
  } catch {
    return null;
  }
}

export function formatEvaluatedAmount(value: number): string {
  const rounded = Math.round(value * 100) / 100;
  return String(rounded);
}

type Token =
  | { kind: 'num'; value: number }
  | { kind: 'op'; op: '+' | '-' | '*' | '/' }
  | { kind: 'lparen' }
  | { kind: 'rparen' };

function tokenize(expr: string): Token[] {
  const tokens: Token[] = [];
  let i = 0;

  while (i < expr.length) {
    const ch = expr[i];
    if (ch === ' ' || ch === '\t') {
      i++;
      continue;
    }
    if (ch === '(') {
      tokens.push({ kind: 'lparen' });
      i++;
      continue;
    }
    if (ch === ')') {
      tokens.push({ kind: 'rparen' });
      i++;
      continue;
    }
    if (ch === '+' || ch === '-' || ch === '*' || ch === '/') {
      tokens.push({ kind: 'op', op: ch });
      i++;
      continue;
    }
    if (/\d/.test(ch) || ch === '.') {
      let j = i;
      while (j < expr.length && /[\d.]/.test(expr[j])) j++;
      const raw = expr.slice(i, j);
      if (raw === '.' || raw.split('.').length > 2) throw new Error('invalid number');
      const value = Number(raw);
      if (!Number.isFinite(value)) throw new Error('invalid number');
      tokens.push({ kind: 'num', value });
      i = j;
      continue;
    }
    throw new Error('invalid character');
  }

  return tokens;
}

function parseExpression(tokens: Token[]): number {
  let pos = 0;

  function peek(): Token | undefined {
    return tokens[pos];
  }

  function consume(): Token {
    const token = tokens[pos];
    if (!token) throw new Error('unexpected end');
    pos++;
    return token;
  }

  function parseExpr(): number {
    let value = parseTerm();
    while (true) {
      const next = peek();
      if (next?.kind !== 'op' || (next.op !== '+' && next.op !== '-')) break;
      const op = (consume() as Extract<Token, { kind: 'op' }>).op;
      const right = parseTerm();
      value = op === '+' ? value + right : value - right;
    }
    return value;
  }

  function parseTerm(): number {
    let value = parseFactor();
    while (true) {
      const next = peek();
      if (next?.kind !== 'op' || (next.op !== '*' && next.op !== '/')) break;
      const op = (consume() as Extract<Token, { kind: 'op' }>).op;
      const right = parseFactor();
      if (op === '/' && right === 0) throw new Error('division by zero');
      value = op === '*' ? value * right : value / right;
    }
    return value;
  }

  function parseFactor(): number {
    const token = peek();
    if (!token) throw new Error('unexpected end');

    if (token.kind === 'op' && token.op === '-') {
      consume();
      return -parseFactor();
    }
    if (token.kind === 'op' && token.op === '+') {
      consume();
      return parseFactor();
    }
    if (token.kind === 'lparen') {
      consume();
      const value = parseExpr();
      if (peek()?.kind !== 'rparen') throw new Error('missing )');
      consume();
      return value;
    }
    if (token.kind === 'num') {
      consume();
      return token.value;
    }

    throw new Error('invalid expression');
  }

  const result = parseExpr();
  if (pos < tokens.length) throw new Error('trailing tokens');
  return result;
}
