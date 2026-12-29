import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
} from 'react'
import {
  BookOpenText,
  Bug,
  Camera,
  CheckCircle2,
  ChevronDown,
  Clock,
  Droplets,
  ImagePlus,
  Leaf,
  Lightbulb,
  RefreshCw,
  ScanLine,
  ShieldAlert,
  ShieldCheck,
  Sprout,
  Wrench,
} from 'lucide-react'
import { CARE_GUIDES, STAGES, STAGE_GUIDES } from '../data'
import type { DetectionResult, StageKey } from '../types'
import { analyzeLeafPhoto } from '../lib/detect'
import PageHead from '../components/PageHead'

const CARE_ICONS: Record<string, typeof Droplets> = {
  siram: Droplets,
  pupuk: Sprout,
  hama: Bug,
  rutin: Wrench,
}

type SampleKind = 'spot' | 'curl'

interface PickedImage {
  src: string
  name: string
  isObjectUrl: boolean
  sample?: SampleKind
}

const SAMPLES: Record<SampleKind, { src: string; name: string }> = {
  spot: { src: '/images/leaf-spot.jpg', name: 'Contoh daun bercak' },
  curl: { src: '/images/leaf-curl.jpg', name: 'Contoh daun menguning' },
}

export default function Guide() {
  const [openCare, setOpenCare] = useState<string | null>('siram')
  const [picked, setPicked] = useState<PickedImage | null>(null)
  const [result, setResult] = useState<DetectionResult | null>(null)
  const [analyzing, setAnalyzing] = useState(false)
  const [dragOver, setDragOver] = useState(false)
  const [error, setError] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)
  const resultRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    return () => {
      if (picked?.isObjectUrl) URL.revokeObjectURL(picked.src)
    }
  }, [picked])

  function pickFile(file: File | undefined) {
    if (!file) return
    if (!file.type.startsWith('image/')) {
      setError('File harus berupa gambar JPG, PNG, atau WEBP.')
      return
    }
    if (file.size > 8 * 1024 * 1024) {
      setError('Ukuran foto terlalu besar. Maksimal 8 MB.')
      return
    }
    setPicked({ src: URL.createObjectURL(file), name: file.name, isObjectUrl: true })
    setResult(null)
    setError('')
  }

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    pickFile(event.target.files?.[0])
    event.target.value = ''
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault()
    setDragOver(false)
    if (analyzing) return
    pickFile(event.dataTransfer.files?.[0])
  }

  function useSample(kind: SampleKind) {
    if (analyzing) return
    const sample = SAMPLES[kind]
    setPicked({ src: sample.src, name: sample.name, isObjectUrl: false, sample: kind })
    setResult(null)
    setError('')
  }

  function resetDetection() {
    setPicked(null)
    setResult(null)
    setError('')
  }

  async function handleAnalyze() {
    if (!picked || analyzing) return
    setAnalyzing(true)
    setResult(null)
    setError('')
    const src = picked.src
    try {
      const [analysis] = await Promise.all([
        analyzeLeafPhoto(src),
        new Promise((resolve) => window.setTimeout(resolve, 1300)),
      ])
      setResult(analysis)
      window.setTimeout(() => {
        resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
      }, 80)
    } catch {
      setError('Foto tidak dapat dianalisis. Coba gunakan foto lain.')
    } finally {
      setAnalyzing(false)
    }
  }

  const ResultIcon =
    result?.key === 'healthy'
      ? ShieldCheck
      : result?.key === 'unclear'
        ? RefreshCw
        : ShieldAlert

  return (
    <div className="page">
      <PageHead
        title="Panduan & Deteksi"
        subtitle="Langkah perawatan lengkap dan alat bantu untuk memeriksa kondisi daun cabai."
      />

      <section className="guide-hero" aria-labelledby="guide-hero-title">
        <img
          className="guide-hero-img"
          src="/images/crate.jpg"
          alt="Tanaman cabai berbuah lebat dalam keranjang"
        />
        <div className="guide-hero-content">
          <span className="hero-chip">
            <BookOpenText size={13} /> Panduan Perawatan Tanaman Cabai
          </span>
          <h2 id="guide-hero-title">Rawat dari bibit sampai panen.</h2>
          <p>
            Ikuti langkah perawatan yang terstruktur dan sesuai fase pertumbuhan. Semua tips
            disusun sederhana agar mudah dipraktikkan di rumah.
          </p>
          <button
            type="button"
            className="btn btn-lime"
            onClick={() =>
              document.getElementById('tahapan')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
            }
          >
            Lihat Tahapan <ChevronDown size={17} />
          </button>
        </div>
      </section>

      <section className="guide-section" aria-labelledby="care-title">
        <div className="section-title-row">
          <div>
            <h2 id="care-title">Panduan Perawatan</h2>
            <p>Empat kebiasaan utama yang membuat tanaman cabai tumbuh sehat.</p>
          </div>
        </div>
        <div className="care-grid">
          {CARE_GUIDES.map((guide) => {
            const Icon = CARE_ICONS[guide.id] ?? Leaf
            const isOpen = openCare === guide.id
            return (
              <article key={guide.id} className={`care-item card ${isOpen ? 'open' : ''}`}>
                <button
                  type="button"
                  className="care-head"
                  aria-expanded={isOpen}
                  onClick={() => setOpenCare(isOpen ? null : guide.id)}
                >
                  <span className={`care-icon care-${guide.id}`}>
                    <Icon size={21} />
                  </span>
                  <span className="care-text">
                    <strong>{guide.title}</strong>
                    <span>{guide.subtitle}</span>
                  </span>
                  <span className="care-freq">
                    <Clock size={12} /> {guide.frequency}
                  </span>
                  <ChevronDown className="care-chevron" size={18} />
                </button>
                <div className={`care-body ${isOpen ? 'open' : ''}`}>
                  <div className="care-body-inner">
                    <ol>
                      {guide.details.map((detail) => (
                        <li key={detail}>{detail}</li>
                      ))}
                    </ol>
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      </section>

      <section className="guide-section" id="tahapan" aria-labelledby="stage-title">
        <div className="section-title-row">
          <div>
            <h2 id="stage-title">Tahapan Budidaya Cabai</h2>
            <p>Kenali apa yang tanaman butuhkan di setiap fase.</p>
          </div>
        </div>
        <div className="stage-guide-grid">
          {STAGE_GUIDES.map((guide, index) => {
            const meta = STAGES[guide.stage as StageKey]
            return (
              <article key={guide.stage} className={`stage-guide card stage-card-${guide.stage}`}>
                <div className="stage-guide-top">
                  <span className="stage-number">0{index + 1}</span>
                  <div>
                    <span className={`stage-pill stage-${guide.stage}`}>{meta.label}</span>
                    <span className="stage-range">{meta.range}</span>
                  </div>
                </div>
                <h3>{guide.title}</h3>
                <p>{guide.summary}</p>
                <ul>
                  {guide.tips.map((tip) => (
                    <li key={tip}>
                      <CheckCircle2 size={15} /> <span>{tip}</span>
                    </li>
                  ))}
                </ul>
              </article>
            )
          })}
        </div>
      </section>

      <section className="guide-section detect-section" aria-labelledby="detect-title">
        <div className="section-title-row">
          <div>
            <h2 id="detect-title">Deteksi Masalah Tanaman</h2>
            <p>Unggah foto daun untuk melihat kemungkinan masalah dan langkah awal penanganannya.</p>
          </div>
          <span className="soft-badge">
            <ScanLine size={14} /> Deteksi dini
          </span>
        </div>

        <div className="detect-grid">
          <div className="detect-upload card">
            <div
              className={`upload-zone ${dragOver ? 'drag-over' : ''} ${picked ? 'has-image' : ''}`}
              onDragOver={(event) => {
                event.preventDefault()
                if (!analyzing) setDragOver(true)
              }}
              onDragLeave={() => setDragOver(false)}
              onDrop={handleDrop}
            >
              {picked ? (
                <>
                  <img className="detect-preview" src={picked.src} alt={picked.name} />
                  <div className="scan-corners" aria-hidden="true">
                    <i />
                    <i />
                    <i />
                    <i />
                  </div>
                  {analyzing && (
                    <>
                      <span className="scan-line" aria-hidden="true" />
                      <span className="scan-status">
                        <ScanLine size={15} /> Menganalisis warna & pola daun...
                      </span>
                    </>
                  )}
                </>
              ) : (
                <div className="upload-empty">
                  <span className="upload-icon">
                    <ImagePlus size={28} />
                  </span>
                  <strong>Tarik foto daun ke sini</strong>
                  <span>atau pilih foto dari perangkat · JPG, PNG, WEBP · maks. 8 MB</span>
                </div>
              )}
            </div>

            <input
              ref={inputRef}
              type="file"
              accept="image/*"
              className="sr-only"
              onChange={handleFileChange}
            />

            <div className="detect-actions">
              <button
                type="button"
                className={`btn ${picked ? 'btn-secondary' : 'btn-primary'}`}
                disabled={analyzing}
                onClick={() => inputRef.current?.click()}
              >
                <Camera size={17} /> {picked ? 'Ganti Foto' : 'Pilih Foto'}
              </button>
              <button
                type="button"
                className={`btn ${picked ? 'btn-primary' : 'btn-secondary'}`}
                disabled={!picked || analyzing}
                onClick={handleAnalyze}
              >
                <ScanLine size={17} /> {analyzing ? 'Menganalisis...' : 'Analisis Sekarang'}
              </button>
            </div>

            <div className="sample-row">
              <span>Belum punya foto? Coba contoh:</span>
              <button
                type="button"
                className={picked?.sample === 'spot' ? 'active' : ''}
                disabled={analyzing}
                onClick={() => useSample('spot')}
              >
                Daun bercak
              </button>
              <button
                type="button"
                className={picked?.sample === 'curl' ? 'active' : ''}
                disabled={analyzing}
                onClick={() => useSample('curl')}
              >
                Daun menguning
              </button>
            </div>

            {error && <p className="form-error">{error}</p>}

            <p className="detect-tip">
              <Lightbulb size={15} /> Gunakan foto satu daun dari jarak 15–20 cm dengan cahaya
              cukup. Foto yang jelas memberi hasil lebih baik.
            </p>
          </div>

          <div
            ref={resultRef}
            className={`detect-result card ${result ? `result-${result.key}` : ''}`}
            aria-live="polite"
          >
            {!result && !analyzing && (
              <div className="result-placeholder">
                <span className="result-placeholder-icon">
                  <ShieldCheck size={30} />
                </span>
                <h3>Hasil deteksi muncul di sini</h3>
                <p>
                  Unggah foto daun cabai, lalu tekan <strong>Analisis Sekarang</strong>. Kami akan
                  memberi perkiraan masalah dan langkah awal penanganannya.
                </p>
                <ol className="result-steps">
                  <li>
                    <span>1</span> Foto satu daun dari dekat
                  </li>
                  <li>
                    <span>2</span> Pastikan cahaya cukup dan tidak buram
                  </li>
                  <li>
                    <span>3</span> Baca langkah penanganan yang disarankan
                  </li>
                </ol>
                <p className="mini-disclaimer">
                  Alat bantu skrining awal, bukan diagnosis laboratorium.
                </p>
              </div>
            )}

            {analyzing && (
              <div className="result-loading">
                <span className="pulse-ring">
                  <ScanLine size={28} />
                </span>
                <h3>Memeriksa foto...</h3>
                <p>Mencocokkan warna, bercak, dan pola daun pada foto.</p>
                <div className="skeleton-lines" aria-hidden="true">
                  <i />
                  <i />
                  <i />
                </div>
              </div>
            )}

            {result && (
              <div className="result-content">
                <div className="result-top">
                  <span className="soft-badge">
                    <ScanLine size={14} /> Hasil deteksi dini
                  </span>
                  {result.key !== 'unclear' && (
                    <span className={`severity-pill severity-${result.key}`}>
                      {result.key === 'healthy' ? 'Aman' : `Tingkat ${result.severity}`}
                    </span>
                  )}
                </div>

                <div className="result-title-row">
                  <span className="result-icon">
                    <ResultIcon size={24} />
                  </span>
                  <div>
                    <h3>{result.title}</h3>
                    <p>Kemungkinan berdasarkan warna dan pola pada foto</p>
                  </div>
                </div>

                {result.key !== 'unclear' && (
                  <div className="confidence">
                    <div className="confidence-top">
                      <span>Kecocokan pola</span>
                      <strong>{result.confidence}%</strong>
                    </div>
                    <div className="confidence-track">
                      <span style={{ width: `${result.confidence}%` }} />
                    </div>
                  </div>
                )}

                <p className="result-summary">{result.summary}</p>

                <h4>Langkah penanganan</h4>
                <ol className="action-list">
                  {result.actions.map((action, index) => (
                    <li key={action}>
                      <span>{index + 1}</span>
                      <p>{action}</p>
                    </li>
                  ))}
                </ol>

                <p className="result-disclaimer">
                  <ShieldAlert size={15} /> Hasil ini perkiraan awal, bukan diagnosis
                  laboratorium. Untuk kepastian, konsultasikan dengan penyuluh pertanian.
                </p>

                <button type="button" className="btn btn-ghost btn-sm" onClick={resetDetection}>
                  <RefreshCw size={15} /> Analisis foto lain
                </button>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  )
}
