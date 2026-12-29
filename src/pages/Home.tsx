import type { LucideIcon } from 'lucide-react'
import {
  BookOpenText,
  BriefcaseBusiness,
  CalendarCheck2,
  Calculator,
  ClipboardList,
  Sparkles,
  Sprout,
  TrendingUp,
} from 'lucide-react'
import type { GardenBed, View } from '../types'
import {
  daysSince,
  formatNumber,
  getPotentialKg,
  getPrimaryBed,
  getRecommendation,
  getStage,
  YIELD_PER_PLANT,
} from '../lib/garden'

interface HomeProps {
  beds: GardenBed[]
  onNavigate: (view: View) => void
}

interface Feature {
  view: View
  title: string
  icon: LucideIcon
  tone: string
}

const FEATURES: Feature[] = [
  { view: 'garden', title: 'Kebun Saya', icon: Sprout, tone: 'lime' },
  { view: 'schedule', title: 'Jadwal Perawatan', icon: CalendarCheck2, tone: 'sky' },
  { view: 'guide', title: 'Panduan Budidaya', icon: BookOpenText, tone: 'mint' },
  { view: 'profit', title: 'Hitung Keuntungan', icon: Calculator, tone: 'amber' },
  { view: 'harvest', title: 'Catatan Panen', icon: ClipboardList, tone: 'coral' },
  { view: 'plan', title: 'Rencana Usaha', icon: BriefcaseBusiness, tone: 'violet' },
]

export default function Home({ beds, onNavigate }: HomeProps) {
  const primaryBed = getPrimaryBed(beds)
  const stage = primaryBed ? getStage(daysSince(primaryBed.plantedAt)) : null
  const recommendation = stage
    ? getRecommendation(stage.key)
    : {
        title: 'Tanam Cabai di Rumah Lebih Mudah',
        guideStage: 'persemaian' as const,
      }

  const potentialKg = getPotentialKg(beds)
  const heroTarget: View = primaryBed ? 'guide' : 'garden'

  return (
    <div className="page page-home">
      <section className="hero" aria-labelledby="hero-title">
        <img
          className="hero-img"
          src="/images/hero-alt.jpg"
          alt="Tanaman cabai dengan buah merah dan hijau"
        />
        <div className="hero-content">
          <span className="hero-chip">
            <Sparkles size={13} />
            {primaryBed ? 'Rekomendasi hari ini' : 'Mulai kebun pertamamu'}
          </span>
          <h2 id="hero-title">{recommendation.title}</h2>
          <button type="button" className="btn btn-lime" onClick={() => onNavigate(heroTarget)}>
            {primaryBed ? 'Lihat Panduan' : 'Mulai Sekarang'}
          </button>
        </div>
      </section>

      <section className="features-section" aria-label="Fitur CabaiPintar">
        <div className="features-grid">
          {FEATURES.map((feature) => {
            const Icon = feature.icon
            return (
              <button
                key={feature.view}
                type="button"
                className="feature-card"
                onClick={() => onNavigate(feature.view)}
              >
                <span className={`feature-icon tone-${feature.tone}`}>
                  <Icon size={22} strokeWidth={2.1} />
                </span>
                <strong>{feature.title}</strong>
              </button>
            )
          })}
        </div>
      </section>

      <section className={`potensi-card ${potentialKg === 0 ? 'potensi-empty' : ''}`}>
        <div className="potensi-info">
          <span className="potensi-label">
            <TrendingUp size={15} /> Potensi Panen
          </span>
          {potentialKg > 0 ? (
            <>
              <strong>±{formatNumber(YIELD_PER_PLANT)} kg</strong>
              <span className="potensi-sub">per tanaman</span>
            </>
          ) : (
            <>
              <strong>Belum ada tanaman</strong>
              <span className="potensi-sub">Tambahkan bedeng pertamamu.</span>
            </>
          )}
        </div>
        <img
          className="potensi-img"
          src="/images/harvest.jpg"
          alt="Hasil panen cabai merah segar"
        />
      </section>
    </div>
  )
}
