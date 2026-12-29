import type { LucideIcon } from 'lucide-react'
import {
  ArrowRight,
  ArrowUpRight,
  BookOpenText,
  BriefcaseBusiness,
  CalendarCheck2,
  Check,
  CheckCircle2,
  Circle,
  ClipboardList,
  Calculator,
  Sparkles,
  Sprout,
  TrendingUp,
} from 'lucide-react'
import type { CareTask, GardenBed, View } from '../types'
import {
  daysSince,
  formatLongDate,
  formatNumber,
  getCycleProgress,
  getGreeting,
  getPotentialKg,
  getPrimaryBed,
  getRecommendation,
  getStage,
  taskDateLabel,
  todayISO,
} from '../lib/garden'
import { YIELD_PER_PLANT } from '../lib/garden'

interface HomeProps {
  beds: GardenBed[]
  tasks: CareTask[]
  onNavigate: (view: View) => void
  onToggleTask: (id: string) => void
}

interface Feature {
  view: View
  title: string
  description: string
  icon: LucideIcon
  tone: string
}

const FEATURES: Feature[] = [
  {
    view: 'garden',
    title: 'Kebun Saya',
    description: 'Pantau tanaman & fase tumbuh',
    icon: Sprout,
    tone: 'lime',
  },
  {
    view: 'schedule',
    title: 'Jadwal Perawatan',
    description: 'Ingatkan siram, pupuk & hama',
    icon: CalendarCheck2,
    tone: 'sky',
  },
  {
    view: 'guide',
    title: 'Panduan Budidaya',
    description: 'Langkah tanam dari benih ke panen',
    icon: BookOpenText,
    tone: 'mint',
  },
  {
    view: 'profit',
    title: 'Hitung Keuntungan',
    description: 'Estimasi omzet, biaya & laba',
    icon: Calculator,
    tone: 'amber',
  },
  {
    view: 'harvest',
    title: 'Catatan Panen',
    description: 'Rekam hasil panen & pemasukan',
    icon: ClipboardList,
    tone: 'coral',
  },
  {
    view: 'plan',
    title: 'Rencana Usaha',
    description: 'Siapkan strategi dan target pasar',
    icon: BriefcaseBusiness,
    tone: 'violet',
  },
]

export default function Home({ beds, tasks, onNavigate, onToggleTask }: HomeProps) {
  const today = todayISO()
  const primaryBed = getPrimaryBed(beds)
  const stage = primaryBed ? getStage(daysSince(primaryBed.plantedAt)) : null
  const recommendation = stage
    ? getRecommendation(stage.key)
    : {
        title: 'Tanam Cabai di Rumah Lebih Mudah',
        body: 'Panduan lengkap, jadwal teratur, dan catatan panen dalam satu tempat. Mulai dari bedeng pertama Anda.',
        guideStage: 'persemaian' as const,
      }

  const totalPlants = beds.reduce((total, bed) => total + bed.count, 0)
  const potentialKg = getPotentialKg(beds)
  const todayTasks = tasks
    .filter((task) => !task.done && task.date <= today)
    .sort((a, b) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time))
  const heroTarget: View = primaryBed ? 'guide' : 'garden'

  return (
    <div className="page page-home">
      <div className="home-top">
        <div>
          <p className="eyebrow">{getGreeting()}, Sahabat Kebun</p>
          <h1>Siap merawat cabai hari ini?</h1>
        </div>
        <span className="date-chip">{formatLongDate()}</span>
      </div>

      <div className="home-grid">
        <div className="home-main">
          <section className="hero" aria-labelledby="hero-title">
            <img
              className="hero-img"
              src="/images/hero-alt.jpg"
              alt="Tanaman cabai dengan buah merah dan hijau"
            />
            <div className="hero-content">
              <span className="hero-chip">
                <Sparkles size={13} />
                {primaryBed ? `Rekomendasi hari ini · ${primaryBed.name}` : 'Mulai kebun pertamamu'}
              </span>
              <h2 id="hero-title">{recommendation.title}</h2>
              <p>{recommendation.body}</p>
              <button
                type="button"
                className="btn btn-lime"
                onClick={() => onNavigate(heroTarget)}
              >
                {primaryBed ? 'Lihat Panduan' : 'Mulai Sekarang'}
                <ArrowRight size={17} />
              </button>
            </div>
          </section>

          <section className="features-section" aria-labelledby="features-title">
            <div className="section-title-row">
              <div>
                <h2 id="features-title">Fitur CabaiPintar</h2>
                <p>Semua kebutuhan bertani cabai ada di satu tempat.</p>
              </div>
            </div>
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
                    <span className="feature-text">
                      <strong>{feature.title}</strong>
                      <span>{feature.description}</span>
                    </span>
                    <ArrowUpRight className="feature-arrow" size={18} />
                  </button>
                )
              })}
            </div>
          </section>
        </div>

        <aside className="home-side">
          <section className={`potensi-card ${potentialKg === 0 ? 'potensi-empty' : ''}`}>
            <div className="potensi-info">
              <span className="potensi-label">
                <TrendingUp size={15} /> Potensi Panen
              </span>
              {potentialKg > 0 ? (
                <>
                  <strong>±{formatNumber(potentialKg)} kg</strong>
                  <span className="potensi-sub">
                    dari {totalPlants} tanaman · ±{formatNumber(YIELD_PER_PLANT)} kg per tanaman
                  </span>
                </>
              ) : (
                <>
                  <strong>Belum ada tanaman</strong>
                  <span className="potensi-sub">
                    Tambahkan bedeng pertamamu untuk melihat estimasi panen.
                  </span>
                </>
              )}
              <button type="button" className="link-btn" onClick={() => onNavigate('garden')}>
                Lihat kebun <ArrowRight size={14} />
              </button>
            </div>
            <img
              className="potensi-img"
              src="/images/harvest.jpg"
              alt="Hasil panen cabai merah segar"
            />
          </section>

          <section className="side-card today-card" aria-labelledby="today-title">
            <div className="side-card-head">
              <h2 id="today-title">Tugas Hari Ini</h2>
              <span className="count-pill">{todayTasks.length}</span>
            </div>
            {todayTasks.length > 0 ? (
              <ul className="mini-task-list">
                {todayTasks.slice(0, 4).map((task) => (
                  <li key={task.id} className="mini-task">
                    <button
                      type="button"
                      className="mini-check"
                      aria-label={`Selesaikan ${task.title}`}
                      onClick={() => onToggleTask(task.id)}
                    >
                      <Circle size={20} />
                    </button>
                    <div className="mini-task-text">
                      <strong>{task.title}</strong>
                      <span className={task.date < today ? 'late' : ''}>
                        {taskDateLabel(task.date, task.done)} · {task.time}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="mini-empty">
                <CheckCircle2 size={22} />
                <div>
                  <strong>Semua beres!</strong>
                  <span>Belum ada tugas yang menunggu hari ini.</span>
                </div>
              </div>
            )}
            <button type="button" className="link-btn wide" onClick={() => onNavigate('schedule')}>
              Lihat semua jadwal <ArrowRight size={14} />
            </button>
          </section>

          <section className="side-card garden-mini-card" aria-labelledby="garden-mini-title">
            <div className="side-card-head">
              <h2 id="garden-mini-title">Progres Tanaman</h2>
              {beds.length > 0 && <span className="count-pill">{beds.length} bedeng</span>}
            </div>
            {beds.length > 0 ? (
              <ul className="garden-mini-list">
                {beds.slice(0, 3).map((bed) => {
                  const days = daysSince(bed.plantedAt)
                  const bedStage = getStage(days)
                  return (
                    <li key={bed.id}>
                      <div className="garden-mini-top">
                        <strong>{bed.name}</strong>
                        <span className={`stage-pill stage-${bedStage.key}`}>{bedStage.label}</span>
                      </div>
                      <div className="progress-track">
                        <span
                          className={`progress-fill fill-${bedStage.key}`}
                          style={{ width: `${getCycleProgress(days)}%` }}
                        />
                      </div>
                      <span className="garden-mini-meta">
                        Hari ke-{days + 1} · {bed.count} tanaman
                      </span>
                    </li>
                  )
                })}
              </ul>
            ) : (
              <div className="mini-empty">
                <Sprout size={22} />
                <div>
                  <strong>Kebun masih kosong</strong>
                  <span>Tambahkan tanaman pertamamu.</span>
                </div>
              </div>
            )}
            <button type="button" className="link-btn wide" onClick={() => onNavigate('garden')}>
              Kelola kebun <ArrowRight size={14} />
            </button>
          </section>
        </aside>
      </div>

      <div className="home-footnote">
        <Check size={14} /> Data kebun, jadwal, dan catatan tersimpan otomatis di perangkat ini.
      </div>
    </div>
  )
}
