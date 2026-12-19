function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (character) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  })[character] ?? character)
}

export function printDocument(title: string, rows: Array<{ label: string; value: string }>) {
  const popup = window.open('', '_blank')
  if (!popup) return false
  const content = rows.map(({ label, value }) =>
    `<tr><th>${escapeHtml(label)}</th><td>${escapeHtml(value)}</td></tr>`,
  ).join('')
  popup.document.write(`<!doctype html><html><head><title>${escapeHtml(title)}</title>
    <style>body{font:14px Arial,sans-serif;max-width:760px;margin:48px auto;color:#172033}
    h1{font-size:24px}p{color:#64748b}table{width:100%;border-collapse:collapse;margin-top:24px}
    th,td{text-align:left;padding:13px;border-bottom:1px solid #e5ebe8}th{width:34%;color:#64748b}
    @media print{body{margin:0}}</style></head><body><h1>${escapeHtml(title)}</h1>
    <p>ParkFlow demo document · ${escapeHtml(new Date().toLocaleString())}</p>
    <table>${content}</table><script>window.onload=()=>window.print()</script></body></html>`)
  popup.document.close()
  return true
}
