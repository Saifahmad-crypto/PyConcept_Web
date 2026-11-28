import React from 'react';

export function handlePythonEditorKeyDown(
  e: React.KeyboardEvent<HTMLTextAreaElement>,
  value: string,
  onChange: (next: string) => void
): void {
  const el = e.currentTarget;
  const start = el.selectionStart ?? 0;
  const end = el.selectionEnd ?? 0;

  // Tab -> insert 4 spaces
  if (e.key === 'Tab') {
    e.preventDefault();
    if (e.shiftKey) {
      const lineStart = value.lastIndexOf('\n', start - 1) + 1;
      const linePrefix = value.slice(lineStart, start);
      if (linePrefix.startsWith('    ')) {
        const next = value.slice(0, lineStart) + value.slice(lineStart + 4);
        onChange(next);
        requestAnimationFrame(() => {
          el.selectionStart = el.selectionEnd = Math.max(lineStart, start - 4);
        });
      }
      return;
    }
    const next = value.slice(0, start) + '    ' + value.slice(end);
    onChange(next);
    requestAnimationFrame(() => {
      el.selectionStart = el.selectionEnd = start + 4;
    });
    return;
  }

  // Enter -> auto-indent matching current line + 4 spaces if line ends with ':'
  if (e.key === 'Enter') {
    e.preventDefault();
    const lineStart = value.lastIndexOf('\n', start - 1) + 1;
    const beforeCursorOnLine = value.slice(lineStart, start);
    const indentMatch = beforeCursorOnLine.match(/^(\s*)/);
    const baseIndent = indentMatch ? indentMatch[1] : '';
    const trimmed = beforeCursorOnLine.trim();
    const extraIndent = trimmed.endsWith(':') ? '    ' : '';
    const insertion = '\n' + baseIndent + extraIndent;
    const next = value.slice(0, start) + insertion + value.slice(end);
    onChange(next);
    requestAnimationFrame(() => {
      el.selectionStart = el.selectionEnd = start + insertion.length;
    });
    return;
  }

  // Backspace -> smart 4-space dedent when cursor is in leading whitespace
  if (e.key === 'Backspace' && start === end && start > 0) {
    const lineStart = value.lastIndexOf('\n', start - 1) + 1;
    const beforeCursorOnLine = value.slice(lineStart, start);
    if (/^ +$/.test(beforeCursorOnLine) && beforeCursorOnLine.length >= 4 && beforeCursorOnLine.length % 4 === 0) {
      e.preventDefault();
      const next = value.slice(0, start - 4) + value.slice(end);
      onChange(next);
      requestAnimationFrame(() => {
        el.selectionStart = el.selectionEnd = start - 4;
      });
    }
  }
}
