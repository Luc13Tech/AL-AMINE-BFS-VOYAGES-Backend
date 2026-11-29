/** Fichier CSV lisible directement par Excel (point-virgule, encodage UTF-8 avec BOM). */
export function toCsv(rows, columns) {
  const esc = (v) => {
    if (v === null || v === undefined) return '';
    let s = v instanceof Date ? v.toISOString().slice(0, 10) : String(v);
    // Neutralise les formules Excel injectées (=, +, -, @)
    if (/^[=+\-@]/.test(s)) s = `'${s}`;
    return /[";\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const head = columns.map((c) => esc(c.label)).join(';');
  const body = rows.map((r) => columns.map((c) => esc(c.value(r))).join(';')).join('\r\n');
  return `﻿${head}\r\n${body}`;
}
