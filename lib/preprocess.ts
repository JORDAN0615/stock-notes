/**
 * Canvas-based image preprocessing to improve Tesseract OCR accuracy.
 *
 * Strategy: create a single combined canvas so OCR runs only ONCE.
 *
 *   ┌─────────────────────────────┐
 *   │  Full image (2x, grayscale  │  ← catches all single-line stocks
 *   │  + contrast 1.8)            │    incl. color-highlighted rows
 *   ├──────────────┐              │
 *   │ Left 38%     │              │  ← catches multi-line ETF names
 *   │ (3x, gray    │              │    (元大台灣50, 國泰費城半導體)
 *   │ + contrast   │              │
 *   │ 1.5)         │              │
 *   └──────────────┴──────────────┘
 *
 * Both regions feed into a single Tesseract.recognize call,
 * avoiding the instability of running two workers back-to-back.
 */
export async function preprocessImage(file: File): Promise<Blob> {
  const img = await createImageBitmap(file)

  // Full-image region: 2x upscale
  const fullW = img.width * 2
  const fullH = img.height * 2

  // Cropped-column region: left 38%, 3x upscale
  const srcCropW = Math.round(img.width * 0.38)
  const cropW = srcCropW * 3
  const cropH = img.height * 3

  // Combined canvas: full image on top, left-column crop below
  const canvasW = Math.max(fullW, cropW)
  const canvasH = fullH + cropH

  let canvas: OffscreenCanvas | HTMLCanvasElement
  let ctx: OffscreenCanvasRenderingContext2D | CanvasRenderingContext2D | null

  if (typeof OffscreenCanvas !== 'undefined') {
    canvas = new OffscreenCanvas(canvasW, canvasH)
    ctx = canvas.getContext('2d') as OffscreenCanvasRenderingContext2D
  } else {
    canvas = document.createElement('canvas')
    canvas.width = canvasW
    canvas.height = canvasH
    ctx = (canvas as HTMLCanvasElement).getContext('2d')
  }

  if (!ctx) throw new Error('Cannot get 2D context')

  // Draw full image (top region)
  ctx.filter = 'grayscale(1) contrast(1.8)'
  ctx.drawImage(img, 0, 0, fullW, fullH)

  // Draw left column crop (bottom region)
  ctx.filter = 'grayscale(1) contrast(1.5)'
  ctx.drawImage(img, 0, 0, srcCropW, img.height, 0, fullH, cropW, cropH)

  if (canvas instanceof OffscreenCanvas) {
    return canvas.convertToBlob({ type: 'image/png' })
  }
  return new Promise<Blob>((resolve, reject) => {
    ;(canvas as HTMLCanvasElement).toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error('toBlob failed'))),
      'image/png'
    )
  })
}
