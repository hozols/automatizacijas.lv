import type { TextItem } from './types';

/* Reads the text layer of a PDF in the browser. The file is never uploaded anywhere. */

export class PdfError extends Error {
  constructor(public reason: 'password' | 'broken' | 'scan') {
    super(reason);
  }
}

const MAX_PAGES = 20;

export async function readPdf(data: ArrayBuffer): Promise<TextItem[]> {
  const [pdfjs, worker] = await Promise.all([
    import('pdfjs-dist/legacy/build/pdf.mjs'),
    import('pdfjs-dist/legacy/build/pdf.worker.min.mjs?url'),
  ]);
  pdfjs.GlobalWorkerOptions.workerSrc = worker.default;

  // pdf.js takes ownership of the buffer, the caller may still need it for the attachment
  const task = pdfjs.getDocument({ data: new Uint8Array(data.slice(0)) });
  try {
    const doc = await task.promise;
    const items: TextItem[] = [];
    let top = 0;
    for (let n = 1; n <= Math.min(doc.numPages, MAX_PAGES); n++) {
      const page = await doc.getPage(n);
      const viewport = page.getViewport({ scale: 1 });
      const content = await page.getTextContent();
      for (const item of content.items) {
        if (!('str' in item) || !item.str.trim()) continue;
        const [x, y] = viewport.convertToViewportPoint(item.transform[4], item.transform[5]);
        items.push({ str: item.str, x, y: top + y, w: item.width, h: item.height || Math.abs(item.transform[3]) || 10 });
      }
      top += viewport.height;
    }
    // a scan has no text, or only a stamp added on top of the picture
    if (items.reduce((s, i) => s + i.str.length, 0) < 40) throw new PdfError('scan');
    return items;
  } catch (error) {
    if (error instanceof PdfError) throw error;
    throw new PdfError((error as Error)?.name === 'PasswordException' ? 'password' : 'broken');
  } finally {
    void task.destroy();
  }
}
