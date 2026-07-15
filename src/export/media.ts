function safeFileName(name: string): string {
  return name.replace(/[^\p{L}\p{N}-]+/gu, '-').replace(/^-|-$/g, '') || 'aura-bloom'
}

function download(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = fileName
  anchor.click()
  window.setTimeout(() => URL.revokeObjectURL(url), 1_000)
}

export async function downloadPng(canvas: HTMLCanvasElement, name: string): Promise<void> {
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'))
  if (!blob) throw new Error('PNG 이미지를 만들지 못했습니다.')
  download(blob, `${safeFileName(name)}.png`)
}

export function canRecordWebM(canvas: HTMLCanvasElement | null): boolean {
  return Boolean(canvas && 'captureStream' in canvas && window.MediaRecorder)
}

export async function recordWebM(canvas: HTMLCanvasElement, name: string): Promise<void> {
  if (!canRecordWebM(canvas)) throw new Error('이 브라우저는 WebM 녹화를 지원하지 않습니다.')
  const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
    ? 'video/webm;codecs=vp9'
    : 'video/webm'
  const recorder = new MediaRecorder(canvas.captureStream(30), {
    mimeType,
    videoBitsPerSecond: 5_000_000,
  })
  const chunks: Blob[] = []
  recorder.ondataavailable = (event) => {
    if (event.data.size > 0) chunks.push(event.data)
  }
  const completed = new Promise<void>((resolve, reject) => {
    recorder.onerror = () => reject(new Error('WebM 녹화 중 오류가 발생했습니다.'))
    recorder.onstop = () => {
      download(new Blob(chunks, { type: mimeType }), `${safeFileName(name)}.webm`)
      resolve()
    }
  })
  recorder.start(250)
  window.setTimeout(() => recorder.stop(), 3_000)
  await completed
}
