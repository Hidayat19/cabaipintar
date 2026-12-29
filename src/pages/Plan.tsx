import {
  ArrowRight,
  BriefcaseBusiness,
  Check,
  Lightbulb,
  ListChecks,
  Scale,
  Smartphone,
  Store,
  Truck,
  Utensils,
  Wallet,
} from 'lucide-react'
import type { FinanceState, Market, PlanState, View } from '../types'
import { CHECKLIST_ITEMS, MARKET_OPTIONS } from '../data'
import { calcFinance, formatCurrency, formatNumber } from '../lib/garden'
import PageHead from '../components/PageHead'

interface PlanProps {
  plan: PlanState
  finance: FinanceState
  onMarketChange: (market: Market) => void
  onToggleCheck: (id: string) => void
  onNavigate: (view: View) => void
}

const MARKET_ICONS: Record<Market, typeof Store> = {
  'Pasar Tradisional': Store,
  'Reseller & Agen': Truck,
  'Online & Medsos': Smartphone,
  'Restoran & Katering': Utensils,
}

export default function Plan({
  plan,
  finance,
  onMarketChange,
  onToggleCheck,
  onNavigate,
}: PlanProps) {
  const calc = calcFinance(finance)
  const doneCount = CHECKLIST_ITEMS.filter((item) => plan.checklist[item.id]).length
  const percent = Math.round((doneCount / CHECKLIST_ITEMS.length) * 100)
  const selectedMarket = MARKET_OPTIONS.find((item) => item.name === plan.market) ?? MARKET_OPTIONS[0]

  return (
    <div className="page">
      <PageHead
        title="Rencana Usaha"
        subtitle="Tentukan target pasar dan siapkan langkah penting sebelum panen tiba."
        back={{ label: 'Kembali ke Hitung Keuntungan', onClick: () => onNavigate('profit') }}
      />

      <section className="plan-hero" aria-labelledby="plan-hero-title">
        <div className="plan-hero-content">
          <span className="plan-hero-chip">
            <BriefcaseBusiness size={14} /> Rencana Usaha Tani
          </span>
          <h2 id="plan-hero-title">Ubah panen jadi usaha yang terarah.</h2>
          <p>
            Pilih target pasar yang paling cocok, lalu selesaikan checklist kesiapan. Semua langkah
            tersimpan otomatis di perangkat ini.
          </p>
          <div className="plan-hero-chips">
            <span>
              <Scale size={14} /> Target {formatNumber(calc.productionKg, 2)} kg
            </span>
            <span>
              <Wallet size={14} /> Omzet {formatCurrency(calc.revenue)}
            </span>
          </div>
        </div>
        <div className="readiness-card">
          <div
            className="progress-ring"
            style={{ background: `conic-gradient(#24904a ${percent}%, #dbe9d8 0)` }}
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={percent}
            aria-label="Persentase kesiapan rencana usaha"
          >
            <span>{percent}%</span>
          </div>
          <div>
            <strong>Kesiapan rencana</strong>
            <span>
              {doneCount} dari {CHECKLIST_ITEMS.length} langkah selesai
            </span>
          </div>
        </div>
      </section>

      <div className="plan-grid">
        <section className="market-card card" aria-labelledby="market-title">
          <div className="card-head-row">
            <div>
              <h2 id="market-title">Pilih Target Pasar</h2>
              <p>Pilih satu yang paling sesuai dengan kondisi dan tujuan Anda.</p>
            </div>
            <span className="soft-badge">
              <Store size={14} /> Pasar
            </span>
          </div>

          <div className="market-grid" role="radiogroup" aria-label="Target pasar">
            {MARKET_OPTIONS.map((option) => {
              const Icon = MARKET_ICONS[option.name]
              const active = plan.market === option.name
              return (
                <button
                  key={option.name}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  className={`market-option ${active ? 'active' : ''}`}
                  onClick={() => onMarketChange(option.name)}
                >
                  <span className="market-icon">
                    <Icon size={21} />
                  </span>
                  <span className="market-text">
                    <strong>{option.name}</strong>
                    <small>{option.description}</small>
                  </span>
                  <span className="market-radio">{active && <Check size={13} strokeWidth={3} />}</span>
                </button>
              )
            })}
          </div>

          <div className="market-tip">
            <span className="insight-icon">
              <Lightbulb size={18} />
            </span>
            <div>
              <strong>Tips untuk {selectedMarket.name}</strong>
              <p>{selectedMarket.tip}</p>
            </div>
          </div>
        </section>

        <div className="plan-side">
          <section className="checklist-card card" aria-labelledby="checklist-title">
            <div className="card-head-row">
              <div>
                <h2 id="checklist-title">Checklist Kesiapan</h2>
                <p>Centang langkah yang sudah Anda siapkan.</p>
              </div>
              <span className="soft-badge tone-lime">
                <ListChecks size={14} /> {doneCount}/{CHECKLIST_ITEMS.length}
              </span>
            </div>

            <div className="checklist">
              {CHECKLIST_ITEMS.map((item) => {
                const checked = Boolean(plan.checklist[item.id])
                return (
                  <label key={item.id} className={`check-item ${checked ? 'checked' : ''}`}>
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => onToggleCheck(item.id)}
                    />
                    <span className="check-box" aria-hidden="true">
                      {checked && <Check size={14} strokeWidth={3} />}
                    </span>
                    <span className="check-text">
                      <strong>{item.title}</strong>
                      <span>{item.description}</span>
                    </span>
                  </label>
                )
              })}
            </div>
          </section>

          <section className="projection-card card" aria-labelledby="projection-title">
            <div className="card-head-row">
              <div>
                <h2 id="projection-title">Proyeksi Usaha</h2>
                <p>Mengikuti asumsi di menu Hitung Keuntungan.</p>
              </div>
            </div>
            <dl className="projection-list">
              <div>
                <dt>Target produksi</dt>
                <dd>{formatNumber(calc.productionKg, 2)} kg</dd>
              </div>
              <div>
                <dt>Target omzet</dt>
                <dd>{formatCurrency(calc.revenue)}</dd>
              </div>
              <div>
                <dt>Total biaya</dt>
                <dd>{formatCurrency(calc.totalCost)}</dd>
              </div>
              <div className={`profit-row ${calc.profit < 0 ? 'negative' : ''}`}>
                <dt>Estimasi laba</dt>
                <dd>{formatCurrency(calc.profit)}</dd>
              </div>
            </dl>
            <button
              type="button"
              className="btn btn-secondary btn-sm btn-block"
              onClick={() => onNavigate('profit')}
            >
              Ubah Asumsi di Hitung Keuntungan <ArrowRight size={15} />
            </button>
          </section>
        </div>
      </div>
    </div>
  )
}
