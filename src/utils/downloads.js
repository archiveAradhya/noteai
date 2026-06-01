import { formatNoteAsMarkdown, formatQuizAsText } from './aiGenerator'

function downloadFile(fileName, content, type) {
  const blob = new Blob([content], { type })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = fileName
  anchor.style.display = 'none'
  document.body.appendChild(anchor)
  anchor.click()
  document.body.removeChild(anchor)
  window.setTimeout(() => URL.revokeObjectURL(url), 0)
}

export function downloadNoteText(note, fileName = 'noteai-summary.txt') {
  downloadFile(fileName, formatNoteAsMarkdown(note), 'text/plain;charset=utf-8')
}

export function downloadQuizText(title, quizItems, fileName = 'noteai-quiz.txt') {
  downloadFile(fileName, formatQuizAsText(title, quizItems), 'text/plain;charset=utf-8')
}

export function downloadNotePdf(note) {
  const printWindow = window.open('', '_blank', 'width=900,height=700')
  if (!printWindow) return false

  const markdown = formatNoteAsMarkdown(note)
  const escapedContent = markdown
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')

  printWindow.document.write(`
    <!doctype html>
    <html>
      <head>
        <title>noteai-notes.pdf</title>
        <style>
          body { font-family: Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; color: #111827; margin: 40px; line-height: 1.65; }
          pre { white-space: pre-wrap; font: inherit; }
        </style>
      </head>
      <body>
        <pre>${escapedContent}</pre>
        <script>window.onload = () => { window.print(); window.close(); };</script>
      </body>
    </html>
  `)
  printWindow.document.close()
  return true
}
