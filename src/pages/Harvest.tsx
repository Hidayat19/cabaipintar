import { useState, type FormEvent } from 'react'
import {
  ClipboardList,
  Plus,
  Scale,
  Tag,
  Trash2,
  Wallet,
} from 'lucide-react'
import type { Grade, HarvestRecord, View } from '../types'
import {
  formatCurrency,
  formatDate,
  formatNumber,
  parseISODate,
  todayISO,
} from '../lib/garden'
import PageHead from '../components/PageHead'
import Modal from '../components/Modal'
import { ArrowRight, Lightbulb } from 'lucide-react'

interface HarvestProps {
  harvests: HarvestRecord[]
  bedNames: string[]
  defaultPrice: number
  onAdd: (record: HarvestRecord) => void
  onDelete: (id: string) => void
  onNavigate: (view: View) => void
  notify: (message: string) => void
}

interface HarvestForm {
  date: string
  bedName: string
  weightKg: string
  pricePerKg: string
  grade: Grade
  note: string
}

export default function Harvest({
  harvests,
  bedNames,
  defaultPrice,
  onAdd,
  onDelete,
  onNavigate,
  notify,
}: HarvestProps) {
  const [modalOpen, setModalOpen] = useState(false)
  const [form, setForm] = useState<HarvestForm>({
    date: todayISO(),
    bedName: 'Bedeng Utama',
    weightKg: '',
    pricePerKg: String(defaultPrice),
    grade: 'A',
    note: '',
  })
  const [error, setError] = useState('')

  const totalWeight = harvests.reduce((total, record) => total + record.weightKg, 0)
  const totalRevenue = harvests.reduce(
    (total, record) => total + record.weightKg * record.pricePerKg,
    0,
  )
  const averagePrice = totalWeight > 0 ? totalRevenue / totalWeight : 0
  const sorted = [...harvests].sort((a, b) => b.date.localeCompare(a.date))

  function openAdd() {
    setForm({
      date: todayISO(),
      bedName: bedNames[0] ?? 'Bedeng Utama',
      weightKg: '',
      pricePerKg: String(defaultPrice),
      grade: 'A',
      note: '',
    })
    setError('')
    setModalOpen(true)
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    const bedName = form.bedName.trim()
    const weightKg = Number(form.weightKg)
    const pricePerKg = Number(form.pricePerKg)

    if (!bedName) {
      setError('Nama bedeng atau sumber panen wajib diisi.')
      return
    }
    if (!Number.isFinite(weightKg) || weightKg <= 0) {
      setError('Berat panen harus lebih dari 0 kg.')
      return
    }
    if (!Number.isFinite(pricePerKg) || pricePerKg <= 0) {
      setError('Harga jual harus lebih dari Rp 0.')
      return
    }
    if (!form.date) {
      setError('Tanggal panen wajib diisi.')
      return
    }

    onAdd({
      id: `harvest-${Date.now()}`,
      date: form.date,
      bedName,
      weightKg,
      pricePerKg,
      grade: form.grade,
      note: form.note.trim() || undefined,
    })
    notify('Catatan panen disimpan.')
    setModalOpen(false)
  }

  function handleDelete(record: HarvestRecord) {
    if (window.confirm(`Hapus catatan panen ${formatDate(record.date)} (${record.weightKg} kg)?`)) {
      onDelete(record.id)
      notify('Catatan panen dihapus.')
    }
  }

  return (
    <div className="page">
      <PageHead
        title="Catatan Panen"
        subtitle="Rekam hasil panen, harga jual, dan pemasukan dari kebun Anda."
        back={{ label: 'Kembali ke Hitung Keuntungan', onClick: () => onNavigate('profit') }}
        action={
          <button type="button" className="btn btn-primary" onClick={openAdd}>
            <Plus size={18} /> Catat Panen
          </button>
        }
      />

      <section className="harvest-summary" aria-label="Ringkasan panen">
        <div className="stat-card stat-green">
          <span className="stat-icon">
            <Scale size={21} />
          </span>
          <div>
            <span>Total panen tercatat</span>
            <strong>{formatNumber(totalWeight, 2)} kg</strong>
            <small>dari {harvests.length} catatan</small>
          </div>
        </div>
        <div className="stat-card stat-amber">
          <span className="stat-icon">
            <Wallet size={21} />
          </span>
          <div>
            <span>Total pemasukan</span>
            <strong>{formatCurrency(totalRevenue)}</strong>
            <small>berat × harga jual</small>
          </div>
        </div>
        <div className="stat-card stat-lime">
          <span className="stat-icon">
            <Tag size={21} />
          </span>
          <div>
            <span>Rata-rata harga jual</span>
            <strong>{formatCurrency(averagePrice)}/kg</strong>
            <small>dari semua catatan</small>
          </div>
        </div>
      </section>

      {sorted.length === 0 ? (
        <div className="empty-state card">
          <span className="empty-icon">
            <ClipboardList size={30} />
          </span>
          <h2>Belum ada catatan panen</h2>
          <p>Setelah memetik cabai, catat berat dan harga jualnya di sini. Data akan merangkum pemasukan Anda.</p>
          <button type="button" className="btn btn-primary" onClick={openAdd}>
            <Plus size={18} /> Catat Panen Pertama
          </button>
        </div>
      ) : (
        <ul className="harvest-list">
          {sorted.map((record) => {
            const date = parseISODate(record.date)
            const revenue = record.weightKg * record.pricePerKg
            return (
              <li key={record.id} className="harvest-card card">
                <div className="harvest-date">
                  <strong>{date.getDate()}</strong>
                  <span>
                    {new Intl.DateTimeFormat('id-ID', { month: 'short' }).format(date)}
                  </span>
                  <small>{date.getFullYear()}</small>
                </div>
                <div className="harvest-body">
                  <div className="harvest-top">
                    <h3>{record.bedName}</h3>
                    <span className={`grade-pill grade-${record.grade}`}>Grade {record.grade}</span>
                  </div>
                  <div className="harvest-metrics">
                    <span>
                      <Scale size={14} /> {formatNumber(record.weightKg, 2)} kg
                    </span>
                    <span>
                      <Tag size={14} /> {formatCurrency(record.pricePerKg)}/kg
                    </span>
                  </div>
                  {record.note && <p className="harvest-note">{record.note}</p>}
                </div>
                <div className="harvest-right">
                  <strong>{formatCurrency(revenue)}</strong>
                  <span>Pendapatan</span>
                  <button
                    type="button"
                    className="icon-btn soft danger"
                    onClick={() => handleDelete(record)}
                    aria-label={`Hapus catatan panen ${record.bedName}`}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </li>
            )
          })}
        </ul>
      )}

      <section className="harvest-tip">
        <span className="insight-icon">
          <Lightbulb size={19} />
        </span>
        <div>
          <h2>Langkah berikutnya</h2>
          <p>
            Gunakan rata-rata harga jual di atas untuk memperbarui simulasi keuntungan, lalu susun
            rencana usaha bersama target pasar pilihan Anda.
          </p>
        </div>
        <button type="button" className="btn btn-secondary btn-sm" onClick={() => onNavigate('plan')}>
          Buka Rencana Usaha <ArrowRight size={15} />
        </button>
      </section>

      {modalOpen && (
        <Modal
          title="Catat Hasil Panen"
          subtitle="Isi berat dan harga jual. Pendapatan dihitung otomatis."
          onClose={() => setModalOpen(false)}
        >
          <form className="form-grid" onSubmit={handleSubmit} noValidate>
            <label className="field">
              <span>Tanggal panen</span>
              <input
                type="date"
                value={form.date}
                onChange={(event) => setForm({ ...form, date: event.target.value })}
              />
            </label>

            <label className="field">
              <span>Bedeng / sumber panen</span>
              <input
                type="text"
                list="harvest-bed-options"
                value={form.bedName}
                onChange={(event) => setForm({ ...form, bedName: event.target.value })}
                placeholder="Contoh: Bedeng Depan"
                maxLength={50}
              />
              <datalist id="harvest-bed-options">
                {bedNames.map((name) => (
                  <option key={name} value={name} />
                ))}
              </datalist>
            </label>

            <label className="field">
              <span>Berat panen</span>
              <div className="input-wrap">
                <input
                  type="number"
                  inputMode="decimal"
                  min={0.01}
                  step={0.1}
                  value={form.weightKg}
                  onChange={(event) => setForm({ ...form, weightKg: event.target.value })}
                  placeholder="Contoh: 1.5"
                  autoFocus
                />
                <em>kg</em>
              </div>
            </label>

            <label className="field">
              <span>Harga jual</span>
              <div className="input-wrap">
                <i>Rp</i>
                <input
                  type="number"
                  inputMode="numeric"
                  min={1}
                  step={500}
                  value={form.pricePerKg}
                  onChange={(event) => setForm({ ...form, pricePerKg: event.target.value })}
                />
                <em>/kg</em>
              </div>
            </label>

            <label className="field">
              <span>Grade kualitas</span>
              <select
                value={form.grade}
                onChange={(event) => setForm({ ...form, grade: event.target.value as Grade })}
              >
                <option value="A">Grade A · Merah merata, seragam</option>
                <option value="B">Grade B · Baik, sedikit tidak seragam</option>
                <option value="C">Grade C · Sedang, untuk olahan</option>
              </select>
            </label>

            <label className="field field-full">
              <span>Catatan (opsional)</span>
              <textarea
                rows={2}
                value={form.note}
                onChange={(event) => setForm({ ...form, note: event.target.value })}
                placeholder="Contoh: Dijual ke pasar pagi."
                maxLength={160}
              />
            </label>

            {error && <p className="form-error field-full">{error}</p>}

            <div className="modal-actions field-full">
              <button type="button" className="btn btn-ghost" onClick={() => setModalOpen(false)}>
                Batal
              </button>
              <button type="submit" className="btn btn-primary">
                Simpan Catatan
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  )
}
