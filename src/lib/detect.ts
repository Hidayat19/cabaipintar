import type { DetectionResult } from '../types'

const RESULTS: Record<
  DetectionResult['key'],
  Omit<DetectionResult, 'confidence'>
> = {
  spot: {
    key: 'spot',
    title: 'Bercak Daun',
    severity: 'Sedang',
    summary:
      'Pola foto menunjukkan bercak cokelat pada permukaan daun. Kondisi ini sering muncul saat kelembapan terlalu tinggi, terutama di musim hujan.',
    actions: [
      'Petik dan musnahkan daun yang bercak parah agar tidak menular.',
      'Siram pagi hari di pangkal tanaman. Jangan membasahi daun.',
      'Perbaiki jarak tanam agar udara mengalir lebih lancar.',
      'Jika bercak menyebar cepat, gunakan fungisida sesuai dosis kemasan.',
    ],
  },
  curl: {
    key: 'curl',
    title: 'Daun Menguning & Keriting',
    severity: 'Sedang',
    summary:
      'Foto menunjukkan daun menguning dengan warna tidak merata. Penyebab umumnya kekurangan nutrisi, serangan kutu kebul, atau virus kuning.',
    actions: [
      'Pasang perangkap kuning untuk memantau keberadaan kutu kebul.',
      'Beri pupuk berimbang dan cek kelembapan tanah secara rutin.',
      'Cabut tanaman dengan gejala berat agar tidak menular ke tanaman lain.',
      'Konsultasikan ke penyuluh pertanian untuk memastikan penyebabnya.',
    ],
  },
  healthy: {
    key: 'healthy',
    title: 'Daun Terlihat Sehat',
    severity: 'Aman',
    summary:
      'Sebagian besar daun pada foto berwarna hijau merata. Tidak terlihat pola bercak atau menguning yang mencolok.',
    actions: [
      'Lanjutkan penyiraman dan pemupukan sesuai jadwal.',
      'Periksa balik daun 2–3 kali seminggu untuk deteksi hama lebih awal.',
      'Jaga jarak tanam dan kebersihan sekitar bedeng.',
    ],
  },
  unclear: {
    key: 'unclear',
    title: 'Foto Belum Jelas',
    severity: '—',
    summary:
      'Daun tidak terlihat cukup jelas di dalam foto. Coba ambil foto satu daun dari jarak lebih dekat dengan cahaya yang cukup.',
    actions: [
      'Letakkan daun di latar polos, lalu foto dari jarak 15–20 cm.',
      'Pastikan daun memenuhi sebagian besar foto.',
      'Gunakan cahaya alami dan hindari bayangan.',
    ],
  },
}

function clampScore(value: number, min: number, max: number): number {
  return Math.round(Math.min(max, Math.max(min, value)))
}

function severityFrom(share: number, low: number, high: number): string {
  if (share > high) return 'Berat'
  if (share > low) return 'Sedang'
  return 'Ringan'
}

function hueOf(r: number, g: number, b: number, max: number, delta: number): number {
  if (delta === 0) return 0
  let hue = 0
  if (max === r) hue = 60 * (((g - b) / delta) % 6)
  else if (max === g) hue = 60 * ((b - r) / delta + 2)
  else hue = 60 * ((r - g) / delta + 4)
  return (hue + 360) % 360
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = () => reject(new Error('Gambar tidak dapat dibaca.'))
    image.src = src
  })
}

/**
 * Skrining awal berbasis warna di browser, bukan model machine learning
 * dan bukan diagnosis laboratorium.
 *
 * Foto dipotong 16% di setiap sisi agar fokus ke area tengah. Piksel lalu
 * dikelompokkan dengan HSV: hijau (daun sehat), kuning pucat (klorosis),
 * dan zaitun/cokelat (bercak), serta merah (buah atau objek lain).
 */
export async function analyzeLeafPhoto(src: string): Promise<DetectionResult> {
  try {
    const image = await loadImage(src)
    const sourceWidth = image.naturalWidth || image.width
    const sourceHeight = image.naturalHeight || image.height
    if (!sourceWidth || !sourceHeight) return { ...RESULTS.unclear, confidence: 0 }

    const crop = 0.84
    const cropWidth = sourceWidth * crop
    const cropHeight = sourceHeight * crop
    const offsetX = (sourceWidth - cropWidth) / 2
    const offsetY = (sourceHeight - cropHeight) / 2

    const size = 180
    const canvas = document.createElement('canvas')
    canvas.width = size
    canvas.height = size
    const context = canvas.getContext('2d', { willReadFrequently: true })
    if (!context) return { ...RESULTS.unclear, confidence: 0 }

    context.drawImage(image, offsetX, offsetY, cropWidth, cropHeight, 0, 0, size, size)
    const { data } = context.getImageData(0, 0, size, size)

    let green = 0
    let pale = 0
    let olive = 0
    let red = 0
    let dark = 0
    const total = size * size

    for (let i = 0; i < data.length; i += 4) {
      const r = data[i]
      const g = data[i + 1]
      const b = data[i + 2]
      const max = Math.max(r, g, b)
      const min = Math.min(r, g, b)
      const delta = max - min
      const value = max / 255
      const saturation = max === 0 ? 0 : delta / max
      const hue = hueOf(r, g, b, max, delta)

      if (value < 0.13) {
        dark += 1
        continue
      }

      if ((hue >= 345 || hue < 20) && saturation > 0.5 && value > 0.35) {
        red += 1
        continue
      }

      const isGreen = hue >= 72 && hue <= 170 && saturation >= 0.16 && value >= 0.16
      const isPale = hue >= 58 && hue < 76 && saturation >= 0.2 && saturation <= 0.65 && value >= 0.86
      const isOlive = hue >= 22 && hue < 66 && saturation >= 0.3 && value >= 0.3 && value < 0.76

      if (isGreen) green += 1
      else if (isPale) pale += 1
      else if (isOlive) olive += 1
    }

    const leafBase = green + pale + olive
    const leafCoverage = leafBase / total
    const redShare = red / total

    if (leafCoverage < 0.25) {
      return { ...RESULTS.unclear, confidence: 0 }
    }

    if (redShare > 0.035) {
      return {
        ...RESULTS.unclear,
        summary:
          'Foto memperlihatkan banyak buah atau latar lain di sekitar daun. Coba foto satu daun dari jarak dekat agar warna dan bercaknya terlihat jelas.',
        confidence: 0,
      }
    }

    const greenShare = green / leafBase
    const paleShare = pale / leafBase
    const oliveShare = olive / leafBase

    if (oliveShare > 0.045) {
      return {
        ...RESULTS.spot,
        severity: severityFrom(oliveShare, 0.04, 0.085),
        confidence: clampScore(60 + oliveShare * 230 + paleShare * 80, 62, 93),
      }
    }

    if (paleShare > 0.016) {
      return {
        ...RESULTS.curl,
        severity: severityFrom(paleShare, 0.015, 0.035),
        confidence: clampScore(60 + paleShare * 520 + oliveShare * 60, 62, 91),
      }
    }

    if (greenShare > 0.78) {
      return {
        ...RESULTS.healthy,
        confidence: clampScore(72 + greenShare * 20, 72, 94),
      }
    }

    return { ...RESULTS.unclear, confidence: 0 }
  } catch {
    return { ...RESULTS.unclear, confidence: 0 }
  }
}
