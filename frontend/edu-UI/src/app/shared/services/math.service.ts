import { Injectable } from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import katex from 'katex';

@Injectable({
  providedIn: 'root',
})
export class MathService {
  constructor(private sanitizer: DomSanitizer) {}

  public escapeHtml(text: string): string {
    if (!text) return '';
    return text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /** Escapes HTML and converts Markdown bold (**text**) with word boundaries and inline `code` to HTML. */
  private formatPlainTextHtml(text: string): string {
    return this.escapeHtml(text)
      .replace(/`([^`\r\n]+)`/g, '<code class="paper-inline-code">$1</code>')
      .replace(
        /(^|[\s(>])(\*\*([^\s*](?:[^*]*[^\s*])?)\*\*)(?=[\s.,;:!?)]|$)/g,
        '$1<strong>$3</strong>'
      )
      .replace(/\r?\n/g, '<br/>');
  }

  public isMathSubject(subject?: string): boolean {
    if (!subject) return false;
    const s = subject.toLowerCase().trim();
    const nonMathKeywords = [
      'science', 'physics', 'chemistry', 'biology', 'botany', 'zoology',
      'english', 'history', 'geography', 'social', 'hindi', 'tamil', 'computer'
    ];
    for (const nmk of nonMathKeywords) {
      if (s.includes(nmk) && !s.includes('math')) {
        return false;
      }
    }
    const mathKeywords = [
      'math', 'algebra', 'geometry', 'calculus', 'trigonometry', 'trig', 'arithmetic', 'statistics'
    ];
    return mathKeywords.some((k) => s.includes(k));
  }

  public render(input: string | null | undefined, subject?: string): string {
    if (input == null) return '';
    let str = String(input);
    if (!str.trim()) return '';

    // Extract fenced code blocks (```lang\n...\n```) first so math/table/bold parsers don't mangle code
    const codeBlocks: string[] = [];
    str = str.replace(/```([a-zA-Z0-9_-]*)[ \t]*\r?\n([\s\S]*?)```/g, (_m, lang, code) => {
      const idx = codeBlocks.length;
      const trimmedCode = String(code || '').replace(/\r?\n$/, '');
      const langAttr = lang ? ` data-lang="${this.escapeHtml(lang)}"` : '';
      codeBlocks.push(`<pre class="paper-code-block"${langAttr}><code>${this.escapeHtml(trimmedCode)}</code></pre>`);
      return `\uE000CODEBLOCK_${idx}\uE000`;
    });

    // Keep standalone OR / -- OR -- on its own line above alternative sub-parts (e.g. "OR B. ..." -> "OR\nB. ...")
    str = str.replace(
      /^([ \t]*(?:\*\*)?(?:--\s*)?OR(?:\s*--)?(?:\*\*)?)[ \t]+(?=(?:\*\*)?(?:[A-Z]\.|\([a-zA-Z0-9]+\)|[a-zA-Z0-9]+\)|Alternative\b))/gm,
      '$1\n'
    );
    // Bold standalone "OR" lines
    str = str.replace(/^([ \t]*)OR([ \t]*)$/gm, '$1**OR**$2');

    let rendered = this.renderSegment(str, subject);

    if (codeBlocks.length > 0) {
      rendered = rendered.replace(/\uE000CODEBLOCK_(\d+)\uE000/g, (_m, i) => codeBlocks[Number(i)] || '');
    }
    return rendered;
  }

  private renderSegment(str: string, subject?: string): string {
    if (!str || !str.trim()) {
      return str ? this.escapeHtml(str).replace(/\r?\n/g, '<br/>') : '';
    }

    // Check for match the following two-column patterns or markdown tables (recursively handles all tables)
    const matchTableHtml = this.formatMatchColumnsToHtml(str, subject);
    if (matchTableHtml) {
      return matchTableHtml;
    }

    if (!this.hasMathIndicators(str)) {
      if (this.isMathSubject(subject)) {
        str = this.formatPlainMathToLatex(str, subject);
      }
      if (!this.hasMathIndicators(str)) {
        return this.formatPlainTextHtml(str);
      }
    }

    return this.parseAndRenderMixed(str);
  }

  public formatMatchColumnsToHtml(text: string, subject?: string): string {
    if (!text) return '';

    // 1. Check if text has sequential Column-I ... Column-II or List-I ... List-II or Column A ... Column B
    const matchColRegex = /(Column\s*[-–—]?\s*(?:I|A|1)[^\r\n]*)\r?\n((?:(?:\([a-zA-Z0-9]+\)|[a-zA-Z0-9]+[\.\)])[^\r\n]+\r?\n?)+)\s*(Column\s*[-–—]?\s*(?:II|B|2)[^\r\n]*)\r?\n((?:(?:\([a-zA-Z0-9]+\)|[a-zA-Z0-9]+[\.\)])[^\r\n]+\r?\n?)+)/i;

    const m = text.match(matchColRegex);
    if (m) {
      const header1 = m[1].trim();
      const items1 = m[2].trim().split(/\r?\n/).map(l => l.trim()).filter(l => l.length > 0);
      const header2 = m[3].trim();
      const items2 = m[4].trim().split(/\r?\n/).map(l => l.trim()).filter(l => l.length > 0);

      const maxRows = Math.max(items1.length, items2.length);
      let rowsHtml = '';
      for (let i = 0; i < maxRows; i++) {
        const c1 = items1[i] ? this.escapeHtml(items1[i]) : '';
        const c2 = items2[i] ? this.escapeHtml(items2[i]) : '';
        rowsHtml += `<tr><td>${c1}</td><td>${c2}</td></tr>`;
      }

      const tableHtml = `<table class="paper-match-table"><thead><tr><th>${this.escapeHtml(header1)}</th><th>${this.escapeHtml(header2)}</th></tr></thead><tbody>${rowsHtml}</tbody></table>`;

      const before = text.substring(0, m.index);
      const after = text.substring((m.index || 0) + m[0].length);

      const renderedBefore = before.trim() ? this.renderSegment(before, subject) : '';
      const renderedAfter = after.trim() ? this.renderSegment(after, subject) : '';

      return `${renderedBefore}${tableHtml}${renderedAfter}`;
    }

    // 2. Check if text has a Markdown table
    const lines = text.split(/\r?\n/);
    for (let i = 0; i < lines.length - 1; i++) {
      const headerLine = lines[i].trim();
      const dividerLine = lines[i + 1].trim();

      // Divider row must contain dashes and pipes: e.g. |:---|:---| or |---|---| or :---|---:
      const isDivider = /^\|?[\s:-]+(?:\|[\s:-]+)+\|?$/.test(dividerLine) && dividerLine.includes('-');
      const isHeader = headerLine.includes('|') && headerLine.length > 2;

      if (isHeader && isDivider) {
        const parseRow = (line: string): string[] => {
          let clean = line.trim();
          if (clean.startsWith('|')) clean = clean.substring(1);
          if (clean.endsWith('|')) clean = clean.substring(0, clean.length - 1);
          return clean.split('|').map(c => c.trim());
        };

        const headers = parseRow(headerLine);
        const colCount = headers.length;
        if (colCount >= 2) {
          const rows: string[][] = [];
          let endIdx = i + 2;
          while (endIdx < lines.length) {
            const rowLine = lines[endIdx].trim();
            if (!rowLine.includes('|') && rowLine.length > 0) {
              break; // Not a table row
            }
            if (rowLine.length === 0) {
              break; // Blank line after table
            }
            const cells = parseRow(rowLine);
            while (cells.length < colCount) cells.push('');
            rows.push(cells.slice(0, colCount));
            endIdx++;
          }

          if (rows.length > 0) {
            const tableClass = colCount === 2 ? 'paper-match-table' : 'paper-data-table';
            const renderCell = (c: string): string => {
              if (!c) return '';
              return this.hasMathIndicators(c) ? this.parseAndRenderMixed(c) : this.escapeHtml(c);
            };

            const headerHtml = '<tr>' + headers.map(h => `<th>${renderCell(h)}</th>`).join('') + '</tr>';
            let bodyHtml = '';
            for (const r of rows) {
              bodyHtml += '<tr>' + r.map(c => `<td>${renderCell(c)}</td>`).join('') + '</tr>';
            }

            const tableHtml = `<table class="${tableClass}"><thead>${headerHtml}</thead><tbody>${bodyHtml}</tbody></table>`;
            const beforeLines = lines.slice(0, i);
            const afterLines = lines.slice(endIdx);

            const beforeText = beforeLines.join('\n');
            const afterText = afterLines.join('\n');

            const renderedBefore = beforeText.trim() ? this.renderSegment(beforeText, subject) + '<br/>' : '';
            const renderedAfter = afterText.trim() ? '<br/>' + this.renderSegment(afterText, subject) : '';

            return `${renderedBefore}${tableHtml}${renderedAfter}`;
          }
        }
      }
    }

    // 3. Check for Markdown image: ![alt](url)
    const mdImgRegex = /!\[([^\]]*)\]\(([^)]+)\)/g;
    if (mdImgRegex.test(text)) {
      return text.replace(mdImgRegex, (_match, alt, url) => {
        return `<img class="paper-question-image" src="${encodeURI(url)}" alt="${this.escapeHtml(alt)}" />`;
      });
    }

    return '';
  }

  public formatPlainMathToLatex(text: string, subject?: string): string {
    if (!text || typeof text !== 'string') return text || '';
    if (!this.isMathSubject(subject)) return text;
    if (text.includes('$$')) return text;

    const lines = text.split(/\r?\n/);
    const prefixRe = /^(\s*(?:\(?[a-zA-Z0-9][\.\)\:\-]\s*|Sol(?:ution)?\s*[:\.\-]?|Ans(?:wer)?\s*[:\.\-]?|Given\s*[:\.\-]?|Step\s*\d+\s*[:\.\-]?)\s*)/i;

    const formattedLines: string[] = [];

    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed) {
        formattedLines.push('');
        continue;
      }

      let prefix = '';
      let mathPart = trimmed;
      const mPrefix = trimmed.match(prefixRe);
      if (mPrefix) {
        prefix = mPrefix[1].trim();
        mathPart = trimmed.substring(mPrefix[1].length).trim();
      }

      if (mathPart.startsWith('$$') && mathPart.endsWith('$$')) {
        if (prefix) formattedLines.push(prefix);
        formattedLines.push(mathPart);
        continue;
      }

      if (mathPart.includes('$')) {
        const dollarCount = (mathPart.match(/\$/g) || []).length;
        if (mathPart.startsWith('$') && mathPart.endsWith('$') && dollarCount === 2) {
          mathPart = mathPart.substring(1, mathPart.length - 1).trim();
        } else {
          formattedLines.push(trimmed);
          continue;
        }
      }

      // 1. If line contains '?', it is an English question/instruction, not an equation
      if (mathPart.includes('?')) {
        formattedLines.push(trimmed);
        continue;
      }

      // 2. Strip programming tokens (C++, C#) and grades (A+, B+) before testing math operators
      const cleanedForMathTokens = mathPart
        .replace(/\b[A-Za-z]+(\+{1,2}|#)\b/g, '')
        .replace(/\b[A-Z][+-]\b/g, '');

      // 3. Detect common English sentence / question words
      const commonWords = mathPart.match(
        /\b(what|why|how|when|where|which|who|whom|whose|is|are|was|were|am|be|been|being|have|has|had|do|does|did|will|would|shall|should|can|could|may|might|must|and|or|not|the|a|an|in|on|at|to|for|of|with|from|by|about|as|into|like|through|after|over|between|out|against|during|without|before|under|around|among|explain|describe|define|state|write|discuss|illustrate|mention|list|differentiate|distinguish|compare|evaluate|calculate|solve|find|determine|prove|show|verify|given|that|this|these|those|used|using|use|uses)\b/gi
      ) || [];

      const allWords = mathPart.match(/\b[a-zA-Z]{2,}\b/g) || [];
      const isDescriptiveText =
        commonWords.length >= 1 ||
        (allWords.length >= 3 && !mathPart.includes('=')) ||
        allWords.length >= 4;

      const hasMathTokens =
        /[=><\+\-\*/\^]/.test(cleanedForMathTokens) ||
        /\b\d+\/\d+\b/.test(cleanedForMathTokens) ||
        cleanedForMathTokens.includes('\\frac');

      if (!hasMathTokens || isDescriptiveText || !mathPart) {
        formattedLines.push(trimmed);
        continue;
      }

      let s = mathPart;

      // 1. Balanced parenthesized fractions: (...)/(...) or (...)/term
      const slashPattern = /\)\s*\//;
      while (true) {
        const m = slashPattern.exec(s);
        if (!m) break;
        const closeParenIdx = m.index;
        const slashIdx = closeParenIdx + m[0].length - 1;
        let depth = 0;
        let openParenIdx = -1;
        for (let i = closeParenIdx; i >= 0; i--) {
          if (s[i] === ')') depth++;
          else if (s[i] === '(') {
            depth--;
            if (depth === 0) {
              openParenIdx = i;
              break;
            }
          }
        }
        if (openParenIdx === -1) break;

        const numContent = s.substring(openParenIdx + 1, closeParenIdx);
        const afterSlash = s.substring(slashIdx + 1).replace(/^\s+/, '');
        const wsLen = s.substring(slashIdx + 1).length - afterSlash.length;

        if (afterSlash.startsWith('(')) {
          let dDepth = 0;
          let dEnd = -1;
          for (let j = 0; j < afterSlash.length; j++) {
            if (afterSlash[j] === '(') dDepth++;
            else if (afterSlash[j] === ')') {
              dDepth--;
              if (dDepth === 0) {
                dEnd = j;
                break;
              }
            }
          }
          if (dEnd !== -1) {
            const denomContent = afterSlash.substring(1, dEnd);
            const endDenomIdx = slashIdx + 1 + wsLen + dEnd + 1;
            const frac = `\\frac{${numContent}}{${denomContent}}`;
            s = s.substring(0, openParenIdx) + frac + s.substring(endDenomIdx);
            continue;
          }
        }

        const mDenom = afterSlash.match(/^(-?\d+[a-zA-Z]*|-?[a-zA-Z]+)/);
        if (mDenom) {
          const denomContent = mDenom[1];
          const endDenomIdx = slashIdx + 1 + wsLen + denomContent.length;
          const frac = `\\frac{${numContent}}{${denomContent}}`;
          s = s.substring(0, openParenIdx) + frac + s.substring(endDenomIdx);
          continue;
        }
        break;
      }

      // 2. Term / parenthesized denominator: term / (...)
      s = s.replace(/(-?\d+[a-zA-Z]*|-?[a-zA-Z]+)\s*\/\s*\(([^()]+)\)/g, '\\frac{$1}{$2}');

      // 3. Simple fractions: 4/3, 2/3, 54y/7, -210/242, 16x/3
      s = s.replace(/(^|[^a-zA-Z0-9_/\\])(-?\d+[a-zA-Z]*|-?[a-zA-Z]+)\s*\/\s*(\d+[a-zA-Z]*|[a-zA-Z]+)(?![a-zA-Z0-9_/])/g, '$1\\frac{$2}{$3}');

      // 4. Clean negative signs before \frac
      s = s.replace(/\\frac{-(\d+[a-zA-Z]*)/g, '-\\frac{$1');

      // 5. Multiplication * -> \times
      s = s.replace(/\s*\*\s*/g, ' \\times ');

      // 6. Spacing around =
      s = s.replace(/\s*=\s*/g, ' = ');

      if (prefix) {
        formattedLines.push(`${prefix} $${s.trim()}$`);
      } else {
        formattedLines.push(`$$\\displaystyle ${s.trim()}$$`);
      }
    }

    return formattedLines.join('\n\n');
  }

  public renderSafe(input: string | null | undefined, subject?: string): SafeHtml {
    const rendered = this.render(input, subject);
    return this.sanitizer.bypassSecurityTrustHtml(rendered);
  }

  private hasMathIndicators(text: string): boolean {
    return (
      text.includes('$') ||
      text.includes('\\') ||
      text.includes('{') ||
      text.includes('^') ||
      text.includes('_')
    );
  }

  private isSeparateLine(text: string, matchIndex: number, matchLength: number): boolean {
    const prevNewline = text.lastIndexOf('\n', matchIndex - 1);
    const textBeforeOnLine =
      prevNewline === -1
        ? text.substring(0, matchIndex)
        : text.substring(prevNewline + 1, matchIndex);

    if (textBeforeOnLine.trim().length > 0) {
      return false;
    }

    const matchEnd = matchIndex + matchLength;
    const nextNewline = text.indexOf('\n', matchEnd);
    const textAfterOnLine =
      nextNewline === -1
        ? text.substring(matchEnd)
        : text.substring(matchEnd, nextNewline);

    if (textAfterOnLine.trim().length > 0) {
      return false;
    }

    return true;
  }

  private wrapBareMathOutsideDelimiters(text: string): string {
    const delimRegex = /(\$\$[\s\S]*?\$\$|\\\[[\s\S]*?\\\]|\\\([\s\S]*?\\\)|\$[^\$]+?\$|\\begin\{[a-zA-Z\*]+\}[\s\S]*?\\end\{[a-zA-Z\*]+\})/g;
    return text
      .split(delimRegex)
      .map((part, idx) => {
        if (idx % 2 === 1) return part;
        return part.replace(
          /([A-Za-z0-9\)\]]+)\^(?:\(([^()]+)\)|\{([^{}]+)\}|(-?[A-Za-z0-9]+))/g,
          (_m, base, parenExp, braceExp, simpleExp) => {
            const exp = parenExp ?? braceExp ?? simpleExp;
            return `$${base}^{${exp}}$`;
          }
        );
      })
      .join('');
  }

  private parseAndRenderMixed(text: string): string {
    text = this.wrapBareMathOutsideDelimiters(text);
    // Priority order:
    // 1. $$ ... $$ (display math or inline if text on same line)
    // 2. \[ ... \] (display math or inline if text on same line)
    // 3. \( ... \) (inline math)
    // 4. $ ... $ (inline math)
    // 5. \begin{env} ... \end{env} (e.g. pmatrix, bmatrix, vmatrix, cases, aligned, etc.)
    // 6. Raw LaTeX command with arguments or scripts: \frac{...}{...}, \sqrt{...}, etc.
    // 7. Standalone LaTeX symbol/command: \alpha, \beta, \pm, \times, etc.
    const mathRegex = /(?:\$\$([\s\S]*?)\$\$)|(?:\\\[([\s\S]*?)\\\])|(?:\\\(([\s\S]*?)\\\))|(?:\$([^\$]+?)\$)|(\\begin\{([a-zA-Z\*]+)\}[\s\S]*?\\end\{\6\})|(\\[a-zA-Z]+(?:\{[^{}]*(?:\{[^{}]*\}[^{}]*)*\}|\[[^\[\]]*\]|\^[a-zA-Z0-9]+|_[a-zA-Z0-9]+|\^\{[^{}]*\}|_\{[^{}]*\})+)|(\\[a-zA-Z]+)/g;

    interface ParsedMatch {
      startIndex: number;
      endIndex: number;
      isSeparateLine: boolean;
      displayMode: boolean;
      renderedHtml: string;
    }

    const matches: ParsedMatch[] = [];
    let match: RegExpExecArray | null;

    while ((match = mathRegex.exec(text)) !== null) {
      const startIndex = match.index;
      const rawMatch = match[0];
      const endIndex = startIndex + rawMatch.length;

      let mathContent = '';
      let isExplicitDisplayDelim = false;
      let isEnv = false;
      let isRawCmd = false;

      if (match[1] !== undefined) {
        // $$...$$
        mathContent = match[1];
        isExplicitDisplayDelim = true;
      } else if (match[2] !== undefined) {
        // \[...\]
        mathContent = match[2];
        isExplicitDisplayDelim = true;
      } else if (match[3] !== undefined) {
        // \(...\)
        mathContent = match[3];
      } else if (match[4] !== undefined) {
        // $...$
        mathContent = match[4];
      } else if (match[5] !== undefined) {
        // \begin{env}...\end{env}
        mathContent = match[5];
        isEnv = true;
      } else if (match[7] !== undefined || match[8] !== undefined) {
        // Raw LaTeX command
        mathContent = match[7] || match[8];
        isRawCmd = true;
      }

      // Check if this math match is on its own separate line
      const onSeparateLine = this.isSeparateLine(text, startIndex, rawMatch.length);

      // Display mode is true ONLY when on a separate line AND (explicit display delimiter or standalone environment)
      // When text is on the same line, displayMode MUST be false so equation stays inline beside text!
      const displayMode = onSeparateLine && (isExplicitDisplayDelim || isEnv);

      let renderedHtml = '';
      if (isExplicitDisplayDelim && mathContent.includes('$')) {
        renderedHtml = this.renderCorruptedMixedDisplayMath(mathContent);
      } else if (isRawCmd) {
        // Verify raw command with KaTeX
        try {
          renderedHtml = katex.renderToString(mathContent.trim(), {
            displayMode: false,
            throwOnError: true,
            output: 'htmlAndMathml',
          });
        } catch (e) {
          // Not a valid LaTeX command (e.g. \Users, \note), ignore and treat as text
          continue;
        }
      } else {
        renderedHtml = this.renderKaTeX(mathContent, displayMode);
      }

      matches.push({
        startIndex,
        endIndex,
        isSeparateLine: onSeparateLine,
        displayMode,
        renderedHtml,
      });
    }

    if (matches.length === 0) {
      return this.formatPlainTextHtml(text);
    }

    let result = '';
    let lastIndex = 0;

    for (let i = 0; i < matches.length; i++) {
      const m = matches[i];
      let textBefore = text.substring(lastIndex, m.startIndex);

      // If the upcoming equation is a block display (displayMode: true),
      // remove ONE trailing newline from textBefore to preserve clean spacing without double blank lines
      if (m.displayMode && textBefore.endsWith('\n')) {
        if (textBefore.endsWith('\r\n')) {
          textBefore = textBefore.substring(0, textBefore.length - 2);
        } else {
          textBefore = textBefore.substring(0, textBefore.length - 1);
        }
      }

      // If the preceding equation was a block display (displayMode: true),
      // remove ONE leading newline from textBefore to preserve clean spacing without double blank lines
      const prevMatch = i > 0 ? matches[i - 1] : null;
      if (prevMatch && prevMatch.displayMode) {
        if (textBefore.startsWith('\r\n')) {
          textBefore = textBefore.substring(2);
        } else if (textBefore.startsWith('\n')) {
          textBefore = textBefore.substring(1);
        }
      }

      if (textBefore) {
        result += this.formatPlainTextHtml(textBefore);
      }

      result += m.renderedHtml;
      lastIndex = m.endIndex;
    }

    // Process remaining trailing text
    if (lastIndex < text.length) {
      let remaining = text.substring(lastIndex);
      const lastMatch = matches[matches.length - 1];
      if (lastMatch && lastMatch.displayMode) {
        if (remaining.startsWith('\r\n')) {
          remaining = remaining.substring(2);
        } else if (remaining.startsWith('\n')) {
          remaining = remaining.substring(1);
        }
      }
      if (remaining) {
        // Handle an unclosed trailing $... (e.g., "... = $2^8 = 256.")
        const unclosedMatch = remaining.match(/^([\s\S]*?)\$([^$]+?)([.,;:!?]?)\s*$/);
        if (unclosedMatch && /[\^_\\=+\-*/0-9a-zA-Z]/.test(unclosedMatch[2])) {
          if (unclosedMatch[1]) {
            result += this.formatPlainTextHtml(unclosedMatch[1]);
          }
          result += this.renderKaTeX(unclosedMatch[2], false);
          if (unclosedMatch[3]) {
            result += this.formatPlainTextHtml(unclosedMatch[3]);
          }
        } else {
          result += this.formatPlainTextHtml(remaining);
        }
      }
    }

    return result;
  }

  /**
   * Recovers mixed prose + inline $...$ text that was previously wrapped in $$\displaystyle ...$$.
   */
  private renderCorruptedMixedDisplayMath(mathContent: string): string {
    let repaired = (mathContent || '').replace(/^\s*\\displaystyle\b\s*/, '').trim();
    if (!repaired) return '';

    // If an earlier formatter stripped a leading '$' from "$<math>$; ... $<math>$",
    // restore the leading '$' before re-parsing as mixed prose + math.
    const firstDollar = repaired.indexOf('$');
    if (firstDollar > 0) {
      const beforeFirst = repaired.substring(0, firstDollar);
      const afterFirst = repaired.substring(firstDollar + 1);
      const hasMathBefore = /[\\^_]/.test(beforeFirst);
      const startsWithPunctOrSpace = /^[\s,;:.!?]/.test(afterFirst);
      if (hasMathBefore && startsWithPunctOrSpace) {
        repaired = '$' + repaired;
      }
    }

    return this.parseAndRenderMixed(repaired);
  }

  public renderKaTeX(latex: string, displayMode: boolean): string {
    const clean = (latex || '').trim();
    if (!clean) return '';
    try {
      return katex.renderToString(clean, {
        displayMode: displayMode,
        throwOnError: false,
        output: 'htmlAndMathml',
      });
    } catch (e) {
      if (!displayMode) {
        try {
          return katex.renderToString(clean, {
            displayMode: true,
            throwOnError: false,
            output: 'htmlAndMathml',
          });
        } catch (e2) {
          // ignore
        }
      }
      return `<span class="katex-error">${this.escapeHtml(clean)}</span>`;
    }
  }
}
