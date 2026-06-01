import { getDocument, GlobalWorkerOptions } from 'pdfjs-dist/legacy/build/pdf.mjs'
import pdfWorkerUrl from 'pdfjs-dist/legacy/build/pdf.worker.mjs?url'

GlobalWorkerOptions.workerSrc = pdfWorkerUrl

function normalizeExtractedText(text) {
  return text
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .replace(/[ \t]{2,}/g, ' ')
    .trim()
}

function textItemToString(item) {
  return typeof item?.str === 'string' ? item.str : ''
}

export async function extractPdfText(file) {
  const data = new Uint8Array(await file.arrayBuffer())
  const loadingTask = getDocument({
    data,
    disableFontFace: true,
    useSystemFonts: true,
  })

  const pdf = await loadingTask.promise
  const pages = []

  for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
    const page = await pdf.getPage(pageNumber)
    const content = await page.getTextContent()
    const pageText = content.items
      .map((item) => `${textItemToString(item)}${item.hasEOL ? '\n' : ' '}`)
      .join('')
      .replace(/\s+\n/g, '\n')
      .replace(/[ \t]{2,}/g, ' ')
      .trim()

    if (pageText) pages.push(pageText)
    page.cleanup()
  }

  if (typeof pdf.destroy === 'function') {
    await pdf.destroy()
  } else if (typeof loadingTask.destroy === 'function') {
    await loadingTask.destroy()
  }

  return normalizeExtractedText(pages.join('\n\n'))
}
