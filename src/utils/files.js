export const downloadFile = (name, content, type) => {
  const url = URL.createObjectURL(new Blob([content], { type }))
  const link = document.createElement('a')
  link.href = url
  link.download = name
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

const csvCell = (value) => {
  let text = String(value ?? '')
  // Stops spreadsheets from running typed-in text as a formula.
  if (typeof value === 'string' && /^[=+\-@\t\r]/.test(text)) text = `'${text}`
  return /[",\n\r]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text
}

/** columns: [{ label, value: (row) => any }] */
export const toCsv = (columns, rows) =>
  [columns.map((c) => csvCell(c.label)), ...rows.map((row) => columns.map((c) => csvCell(c.value(row))))].map((cells) => cells.join(',')).join('\r\n')

export const downloadCsv = (name, columns, rows) => downloadFile(name, '\ufeff' + toCsv(columns, rows), 'text/csv;charset=utf-8')
