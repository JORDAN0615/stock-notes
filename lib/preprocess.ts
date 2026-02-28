/**
 * Canvas-based image preprocessing to improve Tesseract OCR accuracy.
 * Pipeline: original → 2x upscale → grayscale + contrast boost → PNG blob
 */
export async function preprocessImage(file: File): Promise<Blob> {
  const img = await createImageBitmap(file)

  const W = img.width * 2
  const H = img.height * 2

  // OffscreenCanvas is available in main thread (Chrome/Edge/Firefox) and Workers.
  // Safari 15.4+ supports it. For older Safari we fall back to a regular Canvas.
  let canvas: OffscreenCanvas | HTMLCanvasElement
  let ctx: OffscreenCanvasRenderingContext2D | CanvasRenderingContext2D | null

  if (typeof OffscreenCanvas !== 'undefined') {
    canvas = new OffscreenCanvas(W, H)
    ctx = canvas.getContext('2d') as OffscreenCanvasRenderingContext2D
  } else {
    canvas = document.createElement('canvas')
    canvas.width = W
    canvas.height = H
    ctx = (canvas as HTMLCanvasElement).getContext('2d')
  }

  if (!ctx) throw new Error('Cannot get 2D context')

  // CSS filter: grayscale then contrast boost.
  // Applied on the second draw so the upscaled pixels get filtered.
  ctx.filter = 'grayscale(1) contrast(1.8)'
  ctx.drawImage(img, 0, 0, W, H)

  if (canvas instanceof OffscreenCanvas) {
    return canvas.convertToBlob({ type: 'image/png' })
  } else {
    return new Promise<Blob>((resolve, reject) => {
      ;(canvas as HTMLCanvasElement).toBlob(
        (blob) => (blob ? resolve(blob) : reject(new Error('toBlob failed'))),
        'image/png'
      )
    })
  }
}
