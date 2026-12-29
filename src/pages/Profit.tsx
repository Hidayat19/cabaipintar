import {
  ArrowRight,
  Calculator,
  ClipboardList,
  Lightbulb,
  RotateCcw,
  Sprout,
  TrendingDown,
  TrendingUp,
  Wallet,
} from 'lucide-react'
import type { FinanceState, View } from '../types'
import { DEFAULT_FINANCE } from '../data'
import {
  calcFinance,
  formatCurrency,
  formatNumber,
} from '../lib/garden'
import PageHead from '../components/PageHead'

interface ProfitProps {
  finance: FinanceState
  onChange: (finance: FinanceState) => void
  onNavigate: (view: View) => void
  gardenPlants: number
}

interface NumberFieldProps {
  label: string
  value: number
  onChange: (value: number) => void
  prefix?: string
  suffix?: string
  hint?: string
  step?: number
  min?: number
}

function NumberField({
  label,
  value,
  onChange,
  prefix,
  suffix,
  hint,
  step = 1,
  min = 0,
}: NumberFieldProps) {
  return (
    <label className="field">
      <span>{label}</span>
      <div className="input-wrap">
        {prefix && <i>{prefix}</i>}
        <input
          type="number"
          inputMode="decimal"
          min={min}
          step={step}
          value={Number.isFinite(value) ? value : 0}
          onChange={(event) => {
            const next = event.target.value === '' ? 0 : Number(event.target.value)
            onChange(Number.isFinite(next) ? Math.max(min, next) : 0)
          }}
        />
        {suffix && <em>{suffix}</em>}
      </div>
      {hint && <small>{hint}</small>}
    </label>
  )
}

export default function Profit({ finance, onChange, onNavigate, gardenPlants }: ProfitProps) {
  const calc = calcFinance(finance)
  const isProfit = calc.profit >= 0
  const maxBar = Math.max(calc.revenue, calc.totalCost, 1)
  const directCost = finance.plants * finance.costPerPlant

  function update<K extends keyof FinanceState>(key: K, value: number) {
    onChange({ ...finance, [key]: value })
  }

  return (
    <div className="page">
      <PageHead
        title="Hitung Keuntungan"
        subtitle="Masukkan asumsi produksi dan harga, lalu lihat estimasi laba usaha tani cabai Anda."
        action={
          <button
            type="button"
            className="btn btn-ghost"
            onClick={() => onChange({ ...DEFAULT_FINANCE })}
          >
            <RotateCcw size={16} /> Reset Angka
          </button>
        }
      />

      <section className={`money-hero ${isProfit ? '' : 'money-loss'}`} aria-label="Estimasi laba bersih">
        <div className="money-hero-main">
          <span className="money-label">
            {isProfit ? <TrendingUp size={15} /> : <TrendingDown size={15} />} Estimasi laba bersih
          </span>
          <strong>{formatCurrency(calc.profit)}</strong>
          <p>
            {isProfit
              ? `Dari omzet ${formatCurrency(calc.revenue)} dengan total biaya ${formatCurrency(calc.totalCost)}.`
              : `Biaya ${formatCurrency(calc.totalCost)} lebih besar dari omzet ${formatCurrency(calc.revenue)}. Coba naikkan harga jual atau tekan biaya.`}
          </p>
        </div>
        <div className="money-hero-stats">
          <div>
            <span>Potensi produksi</span>
            <strong>{formatNumber(calc.productionKg, 2)} kg</strong>
          </div>
          <div>
            <span>Margin laba</span>
            <strong>{formatNumber(calc.margin, 1)}%</strong>
          </div>
          <div>
            <span>R/C ratio</span>
            <strong>{formatNumber(calc.rcRatio, 2)}×</strong>
          </div>
        </div>
      </section>

      <div className="profit-grid">
        <section className="form-card card" aria-labelledby="assumption-title">
          <div className="card-head-row">
            <div>
              <h2 id="assumption-title">Asumsi Perhitungan</h2>
              <p>Ubah angka di bawah. Hasil dihitung ulang secara langsung.</p>
            </div>
            <span className="soft-badge">
              <Calculator size={14} /> Simulasi
            </span>
          </div>

          <div className="form-grid">
            <div className="field field-full">
              <NumberField
                label="Jumlah tanaman"
                value={finance.plants}
                onChange={(value) => update('plants', value)}
                suffix="tanaman"
                min={0}
                hint={`Kebun saat ini memiliki ${gardenPlants} tanaman.`}
              />
              {gardenPlants > 0 && finance.plants !== gardenPlants && (
                <button
                  type="button"
                  className="link-btn align-start"
                  onClick={() => update('plants', gardenPlants)}
                >
                  <Sprout size={14} /> Samakan dengan jumlah tanaman di kebun ({gardenPlants})
                </button>
              )}
            </div>

            <NumberField
              label="Hasil per tanaman"
              value={finance.yieldPerPlant}
              onChange={(value) => update('yieldPerPlant', value)}
              suffix="kg"
              step={0.1}
            />
            <NumberField
              label="Harga jual"
              value={finance.pricePerKg}
              onChange={(value) => update('pricePerKg', value)}
              prefix="Rp"
              suffix="/kg"
              step={1000}
            />
            <NumberField
              label="Biaya bibit, pupuk & pestisida"
              value={finance.costPerPlant}
              onChange={(value) => update('costPerPlant', value)}
              prefix="Rp"
              suffix="/tanaman"
              step={500}
            />
            <NumberField
              label="Biaya lain (lahan, ajir, tenaga)"
              value={finance.otherCost}
              onChange={(value) => update('otherCost', value)}
              prefix="Rp"
              step={5000}
            />
          </div>

          <p className="form-footnote">
            <Lightbulb size={15} /> Angka ini adalah estimasi, bukan jaminan hasil. Sesuaikan dengan
            harga pasar dan biaya nyata di daerah Anda.
          </p>
        </section>

        <div className="result-stack">
          <section className="breakdown-card card" aria-labelledby="breakdown-title">
            <div className="card-head-row">
              <div>
                <h2 id="breakdown-title">Rincian Perhitungan</h2>
                <p>Dari potensi panen sampai laba bersih.</p>
              </div>
              <span className="soft-badge tone-lime">
                <Wallet size={14} /> Rupiah
              </span>
            </div>

            <dl className="breakdown-list">
              <div>
                <dt>Potensi produksi</dt>
                <dd>{formatNumber(calc.productionKg, 2)} kg</dd>
              </div>
              <div>
                <dt>Omzet penjualan</dt>
                <dd>{formatCurrency(calc.revenue)}</dd>
              </div>
              <div>
                <dt>Biaya bibit, pupuk & pestisida</dt>
                <dd>− {formatCurrency(directCost)}</dd>
              </div>
              <div>
                <dt>Biaya lain</dt>
                <dd>− {formatCurrency(finance.otherCost)}</dd>
              </div>
              <div className="total-row">
                <dt>Total biaya</dt>
                <dd>{formatCurrency(calc.totalCost)}</dd>
              </div>
              <div className={`profit-row ${isProfit ? '' : 'negative'}`}>
                <dt>Laba bersih</dt>
                <dd>{formatCurrency(calc.profit)}</dd>
              </div>
            </dl>

            <div className="compare-bars" aria-hidden="true">
              <div>
                <span>Omzet</span>
                <div className="bar-track">
                  <i
                    className="bar-revenue"
                    style={{ width: `${Math.max(4, (calc.revenue / maxBar) * 100)}%` }}
                  />
                </div>
              </div>
              <div>
                <span>Biaya</span>
                <div className="bar-track">
                  <i
                    className="bar-cost"
                    style={{ width: `${Math.max(4, (calc.totalCost / maxBar) * 100)}%` }}
                  />
                </div>
              </div>
            </div>
          </section>

          <section className="insight-card" aria-labelledby="insight-title">
            <span className="insight-icon">
              <Lightbulb size={20} />
            </span>
            <div>
              <h2 id="insight-title">Catatan penting</h2>
              <ul>
                <li>
                  Agar tidak rugi, harga jual minimal{' '}
                  <strong>{formatCurrency(calc.breakEvenPrice)}/kg</strong>.
                </li>
                <li>
                  Dengan harga saat ini, Anda perlu menjual minimal{' '}
                  <strong>{formatNumber(calc.breakEvenKg, 2)} kg</strong> untuk balik modal.
                </li>
                <li>
                  Estimasi laba per tanaman: <strong>{formatCurrency(calc.profitPerPlant)}</strong>.
                </li>
              </ul>
            </div>
          </section>

          <div className="next-links">
            <button type="button" className="next-link card" onClick={() => onNavigate('harvest')}>
              <span className="tone-coral">
                <ClipboardList size={20} />
              </span>
              <div>
                <strong>Catatan Panen</strong>
                <small>Rekam hasil panen yang sudah terjadi</small>
              </div>
              <ArrowRight size={17} />
            </button>
            <button type="button" className="next-link card" onClick={() => onNavigate('plan')}>
              <span className="tone-violet">
                <TrendingUp size={20} />
              </span>
              <div>
                <strong>Rencana Usaha</strong>
                <small>Susun strategi dan target pasar</small>
              </div>
              <ArrowRight size={17} />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
