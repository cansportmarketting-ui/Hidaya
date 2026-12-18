// Generic print helper for Admin Module reports
// Builds a branded, A4-friendly HTML document and triggers the print dialog.

export type PrintColumn = {
  header: string;
  align?: 'left' | 'right' | 'center';
};

export type PrintReportOptions = {
  title: string;            // e.g. "Assets Register"
  dateFrom?: string;        // YYYY-MM-DD
  dateTo?: string;          // YYYY-MM-DD
  columns: PrintColumn[];
  rows: (string | number)[][];
  totalRow?: { label: string; value: string };
  printedBy?: string | null;
};

const escape = (v: unknown) =>
  String(v ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

export function printReport(opts: PrintReportOptions) {
  const { title, dateFrom, dateTo, columns, rows, totalRow, printedBy } = opts;

  const dateLine =
    dateFrom || dateTo
      ? `From: ${dateFrom || '—'}   To: ${dateTo || '—'}`
      : 'All dates';

  const head = columns
    .map(
      (c) =>
        `<th style="text-align:${c.align ?? 'left'};padding:8px;border:1px solid #bbb;background:#f0f0f0;">${escape(c.header)}</th>`
    )
    .join('');

  const body = rows
    .map(
      (r) =>
        `<tr>${r
          .map((cell, i) => {
            const align = columns[i]?.align ?? 'left';
            return `<td style="padding:6px 8px;border:1px solid #ddd;text-align:${align};">${escape(cell)}</td>`;
          })
          .join('')}</tr>`
    )
    .join('');

  const totalHtml = totalRow
    ? `<tr><td colspan="${columns.length - 1}" style="padding:8px;border:1px solid #bbb;text-align:right;font-weight:700;background:#fafafa;">${escape(
        totalRow.label
      )}</td><td style="padding:8px;border:1px solid #bbb;text-align:right;font-weight:700;background:#fafafa;">${escape(
        totalRow.value
      )}</td></tr>`
    : '';

  const printedDate = new Date().toLocaleString('en-PK', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  const html = `<!DOCTYPE html><html><head><title>${escape(title)}</title>
    <style>
      *{box-sizing:border-box}
      body{font-family:Arial,Helvetica,sans-serif;color:#222;padding:24px;margin:0}
      h1{font-size:20px;margin:0 0 2px 0;color:#0a6b3a}
      h2{font-size:14px;margin:0 0 4px 0;font-weight:600}
      .meta{color:#555;font-size:12px;margin-bottom:14px;border-bottom:2px solid #0a6b3a;padding-bottom:8px}
      table{width:100%;border-collapse:collapse;font-size:12px}
      .summary{margin-top:8px;font-size:12px;color:#555}
      .footer{margin-top:18px;font-size:10px;color:#888;border-top:1px solid #ddd;padding-top:6px;display:flex;justify-content:space-between}
      .empty{padding:24px;text-align:center;color:#888;font-style:italic}
      @page{size:A4;margin:14mm}
      @media print{body{padding:0}}
    </style></head><body>
    <h1>Hidayah Education Academy</h1>
    <h2>${escape(title)}</h2>
    <div class="meta">${escape(dateLine)} &middot; ${rows.length} record${rows.length === 1 ? '' : 's'}</div>
    ${
      rows.length === 0
        ? '<div class="empty">No records to print.</div>'
        : `<table><thead><tr>${head}</tr></thead><tbody>${body}${totalHtml}</tbody></table>`
    }
    <div class="footer">
      <span>Printed: ${escape(printedDate)}</span>
      <span>By: ${escape(printedBy || 'System')}</span>
    </div>
    </body></html>`;

  const win = window.open('', '_blank');
  if (!win) return;
  win.document.write(html);
  win.document.close();
  win.focus();
  // Slight delay so styles & layout are ready before print dialog
  setTimeout(() => win.print(), 200);
}
