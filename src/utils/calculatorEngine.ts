function factorial(n: number): number {
  if (!Number.isFinite(n) || n < 0 || !Number.isInteger(n) || n > 170) {
    throw new Error('Factorial inválido');
  }
  let acc = 1;
  for (let i = 2; i <= n; i++) acc *= i;
  return acc;
}

export function formatCalcNumber(num: number): string {
  if (!Number.isFinite(num)) return 'Error';
  const rounded = Math.abs(num) < 1e-12 ? 0 : Number(num.toPrecision(12));
  return rounded.toString().replace('.', ',');
}

export function evaluateExpression(rawExpr: string): { ok: boolean; value: number; formatted: string } {
  const cleaned = rawExpr
    .trim()
    .replace(/,/g, '.')
    .replace(/×/g, '*')
    .replace(/÷/g, '/')
    .replace(/−/g, '-')
    .replace(/π/g, `(${Math.PI})`)
    .replace(/\be\b/g, `(${Math.E})`);

  if (!cleaned) {
    return { ok: true, value: 0, formatted: '0' };
  }

  try {
    const tokens = tokenize(cleaned);
    const rpn = toRPN(tokens);
    const val = evalRPN(rpn);
    if (!Number.isFinite(val)) {
      return { ok: false, value: 0, formatted: 'Error' };
    }
    return { ok: true, value: val, formatted: formatCalcNumber(val) };
  } catch {
    return { ok: false, value: 0, formatted: 'Error' };
  }
}

type Token =
  | { type: 'num'; value: number }
  | { type: 'op'; value: string }
  | { type: 'func'; value: string }
  | { type: 'paren'; value: '(' | ')' }
  | { type: 'postfix'; value: '!' | '%' };

const FUNCTIONS = new Set(['sin', 'cos', 'tan', 'log', 'ln', 'sqrt']);

function tokenize(expr: string): Token[] {
  const normalized = expr.replace(/√/g, 'sqrt');
  const tokens: Token[] = [];
  let i = 0;

  while (i < normalized.length) {
    const ch = normalized[i];

    if (/\s/.test(ch)) {
      i++;
      continue;
    }

    if (/\d|\./.test(ch)) {
      let numStr = '';
      while (i < normalized.length && /[\d.]/.test(normalized[i])) {
        numStr += normalized[i];
        i++;
      }
      const value = Number.parseFloat(numStr);
      if (!Number.isFinite(value)) throw new Error('Número inválido');
      tokens.push({ type: 'num', value });
      continue;
    }

    if (/[a-z]/i.test(ch)) {
      let name = '';
      while (i < normalized.length && /[a-z]/i.test(normalized[i])) {
        name += normalized[i].toLowerCase();
        i++;
      }
      if (!FUNCTIONS.has(name)) throw new Error(`Función desconocida: ${name}`);
      tokens.push({ type: 'func', value: name });
      continue;
    }

    if (ch === '(' || ch === ')') {
      tokens.push({ type: 'paren', value: ch });
      i++;
      continue;
    }

    if (ch === '!' || ch === '%') {
      tokens.push({ type: 'postfix', value: ch });
      i++;
      continue;
    }

    if ('+-*/^'.includes(ch)) {
      // Handle unary minus
      const prev = tokens[tokens.length - 1];
      const isUnary =
        ch === '-' &&
        (!prev || prev.type === 'op' || (prev.type === 'paren' && prev.value === '('));
      if (isUnary) {
        tokens.push({ type: 'num', value: 0 });
      }
      tokens.push({ type: 'op', value: ch });
      i++;
      continue;
    }

    throw new Error(`Carácter inesperado: ${ch}`);
  }

  return tokens;
}

const PRECEDENCE: Record<string, number> = {
  '+': 1,
  '-': 1,
  '*': 2,
  '/': 2,
  '^': 3,
};

function toRPN(tokens: Token[]): Token[] {
  const output: Token[] = [];
  const stack: Token[] = [];

  for (const token of tokens) {
    if (token.type === 'num') {
      output.push(token);
    } else if (token.type === 'postfix') {
      output.push(token);
    } else if (token.type === 'func') {
      stack.push(token);
    } else if (token.type === 'op') {
      while (stack.length > 0) {
        const top = stack[stack.length - 1];
        if (
          top.type === 'func' ||
          (top.type === 'op' &&
            ((token.value !== '^' && PRECEDENCE[top.value] >= PRECEDENCE[token.value]) ||
              (token.value === '^' && PRECEDENCE[top.value] > PRECEDENCE[token.value])))
        ) {
          output.push(stack.pop()!);
        } else {
          break;
        }
      }
      stack.push(token);
    } else if (token.type === 'paren' && token.value === '(') {
      stack.push(token);
    } else if (token.type === 'paren' && token.value === ')') {
      while (stack.length > 0 && !(stack[stack.length - 1].type === 'paren' && stack[stack.length - 1].value === '(')) {
        output.push(stack.pop()!);
      }
      if (stack.length === 0) throw new Error('Paréntesis desbalanceados');
      stack.pop(); // pop '('
      if (stack.length > 0 && stack[stack.length - 1].type === 'func') {
        output.push(stack.pop()!);
      }
    }
  }

  while (stack.length > 0) {
    const top = stack.pop()!;
    if (top.type === 'paren') throw new Error('Paréntesis desbalanceados');
    output.push(top);
  }

  return output;
}

function evalRPN(rpn: Token[]): number {
  const stack: number[] = [];

  for (const token of rpn) {
    if (token.type === 'num') {
      stack.push(token.value);
    } else if (token.type === 'postfix') {
      const a = stack.pop();
      if (a === undefined) throw new Error('Expresión inválida');
      stack.push(token.value === '!' ? factorial(a) : a / 100);
    } else if (token.type === 'func') {
      const a = stack.pop();
      if (a === undefined) throw new Error('Expresión inválida');
      const rad = (a * Math.PI) / 180;
      switch (token.value) {
        case 'sin':
          stack.push(Math.sin(rad));
          break;
        case 'cos':
          stack.push(Math.cos(rad));
          break;
        case 'tan':
          stack.push(Math.tan(rad));
          break;
        case 'log':
          if (a <= 0) throw new Error('Logaritmo inválido');
          stack.push(Math.log10(a));
          break;
        case 'ln':
          if (a <= 0) throw new Error('Logaritmo natural inválido');
          stack.push(Math.log(a));
          break;
        case 'sqrt':
          if (a < 0) throw new Error('Raíz negativa');
          stack.push(Math.sqrt(a));
          break;
      }
    } else if (token.type === 'op') {
      const b = stack.pop();
      const a = stack.pop();
      if (a === undefined || b === undefined) throw new Error('Operación inválida');
      switch (token.value) {
        case '+':
          stack.push(a + b);
          break;
        case '-':
          stack.push(a - b);
          break;
        case '*':
          stack.push(a * b);
          break;
        case '/':
          if (b === 0) throw new Error('División por cero');
          stack.push(a / b);
          break;
        case '^':
          stack.push(Math.pow(a, b));
          break;
      }
    }
  }

  if (stack.length !== 1) throw new Error('Expresión incompleta');
  return stack[0];
}
