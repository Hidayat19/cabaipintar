import { useState, type FormEvent } from 'react'
import {
  CalendarDays,
  Clock,
  Layers,
  Leaf,
  MapPin,
  Pencil,
  Plus,
  Sprout,
  Trash2,
  TrendingUp,
} from 'lucide-react'
import type { GardenBed } from '../types'
import { STAGES, STAGE_ORDER, VARIETIES } from '../data'
import {
  addDays,
  daysSince,
  formatDate,
  formatNumber,
  getCycleProgress,
  getPotentialKg,
  getStage,
  todayISO,
} from '../lib/garden'
import PageHead from '../components/PageHead'
import Modal from '../components/Modal'
import { YIELD_PER_PLANT } from '../lib/garden'

interface GardenProps {
  beds: GardenBed[]
  onAdd: (bed: GardenBed) => void
  onUpdate: (bed: GardenBed) => void
  onDelete: (id: string) => void
  notify: (message: string) => void
}

interface BedForm {
  name: string
  variety: string
  count: string
  plantedAt: string
  location: string
  note: string
}

const EMPTY_FORM: BedForm = {
  name: '',
  variety: VARIETIES[0],
  count: '10',
  plantedAt: todayISO(),
  location: '',
  note: '',
}

export default function Garden({ beds, onAdd, onUpdate, onDelete, notify }: GardenProps) {
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<GardenBed | null>(null)
  const [form, setForm] = useState<BedForm>(EMPTY_FORM)
  const [error, setError] = useState('')

  const totalPlants = beds.reduce((total, bed) => total + bed.count, 0)
  const totalPotential = getPotentialKg(beds)

  function openAdd() {
    setEditing(null)
    setForm({ ...EMPTY_FORM, plantedAt: todayISO() })
    setError('')
    setModalOpen(true)
  }

  function openEdit(bed: GardenBed) {
    setEditing(bed)
    setForm({
      name: bed.name,
      variety: bed.variety,
      count: String(bed.count),
      plantedAt: bed.plantedAt,
      location: bed.location,
      note: bed.note ?? '',
    })
    setError('')
    setModalOpen(true)
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    const name = form.name.trim()
    const location = form.location.trim()
    const count = Number(form.count)

    if (!name) {
      setError('Nama bedeng wajib diisi.')
      return
    }
    if (!Number.isFinite(count) || count < 1) {
      setError('Jumlah tanaman minimal 1.')
      return
    }
    if (!form.plantedAt) {
      setError('Tanggal tanam wajib diisi.')
      return
    }
    if (form.plantedAt > todayISO()) {
      setError('Tanggal tanam tidak boleh di masa depan.')
      return
    }

    const payload: GardenBed = {
      id: editing?.id ?? `bed-${Date.now()}`,
      name,
      variety: form.variety,
      count: Math.round(count),
      plantedAt: form.plantedAt,
      location: location || 'Rumah',
      note: form.note.trim() || undefined,
    }

    if (editing) {
      onUpdate(payload)
      notify('Data tanaman diperbarui.')
    } else {
      onAdd(payload)
      notify('Tanaman baru ditambahkan ke kebun.')
    }
    setModalOpen(false)
  }

  function handleDelete(bed: GardenBed) {
    if (window.confirm(`Hapus "${bed.name}" dari kebun? Data tanaman ini akan hilang.`)) {
      onDelete(bed.id)
      notify('Tanaman dihapus dari kebun.')
    }
  }

  return (
    <div className="page">
      <PageHead
        title="Kebun Saya"
        subtitle="Pantau tanaman, fase pertumbuhan, dan estimasi panen Anda."
        action={
          <button type="button" className="btn btn-primary" onClick={openAdd}>
            <Plus size={18} /> Tambah Tanaman
          </button>
        }
      />

      <section className="garden-stats" aria-label="Ringkasan kebun">
        <div className="stat-card stat-green">
          <span className="stat-icon">
            <Sprout size={21} />
          </span>
          <div>
            <span>Tanaman aktif</span>
            <strong>{totalPlants}</strong>
            <small>batang di {beds.length} bedeng</small>
          </div>
        </div>
        <div className="stat-card stat-lime">
          <span className="stat-icon">
            <Layers size={21} />
          </span>
          <div>
            <span>Bedeng & polybag</span>
            <strong>{beds.length}</strong>
            <small>wadah tanam terdaftar</small>
          </div>
        </div>
        <div className="stat-card stat-amber">
          <span className="stat-icon">
            <TrendingUp size={21} />
          </span>
          <div>
            <span>Potensi panen</span>
            <strong>±{formatNumber(totalPotential)} kg</strong>
            <small>±{formatNumber(YIELD_PER_PLANT)} kg per tanaman</small>
          </div>
        </div>
      </section>

      {beds.length === 0 ? (
        <div className="empty-state card">
          <span className="empty-icon">
            <Sprout size={30} />
          </span>
          <h2>Kebunmu masih kosong</h2>
          <p>Tambahkan bedeng atau polybag pertama. Kami akan menghitung umur dan fase tanamnya otomatis.</p>
          <button type="button" className="btn btn-primary" onClick={openAdd}>
            <Plus size={18} /> Tambah Tanaman Pertama
          </button>
        </div>
      ) : (
        <div className="beds-grid">
          {beds.map((bed) => {
            const days = daysSince(bed.plantedAt)
            const stage = getStage(days)
            const progress = getCycleProgress(days)
            const inHarvest = stage.key === 'panen'
            const harvestDate = formatDate(addDays(bed.plantedAt, 76), {
              day: 'numeric',
              month: 'short',
              year: 'numeric',
            })

            return (
              <article key={bed.id} className={`bed-card card bed-${stage.key}`}>
                <div className="bed-top">
                  <div className="bed-title">
                    <span className="bed-icon">
                      <Leaf size={21} />
                    </span>
                    <div>
                      <h3>{bed.name}</h3>
                      <p>
                        {bed.variety}
                        <span className="dot-sep">•</span>
                        <MapPin size={12} /> {bed.location}
                      </p>
                    </div>
                  </div>
                  <div className="bed-actions">
                    <button
                      type="button"
                      className="icon-btn soft"
                      onClick={() => openEdit(bed)}
                      aria-label={`Edit ${bed.name}`}
                    >
                      <Pencil size={16} />
                    </button>
                    <button
                      type="button"
                      className="icon-btn soft danger"
                      onClick={() => handleDelete(bed)}
                      aria-label={`Hapus ${bed.name}`}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>

                <div className="bed-stage-row">
                  <span className={`stage-pill stage-${stage.key}`}>Fase {stage.label}</span>
                  <span className="bed-dap">
                    <Clock size={13} /> Hari ke-{days + 1}
                  </span>
                </div>

                <div className="bed-progress-wrap">
                  <div
                    className="progress-track big"
                    role="progressbar"
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={progress}
                    aria-label={`Progres siklus tanam ${bed.name}`}
                  >
                    <span
                      className={`progress-fill fill-${stage.key}`}
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                  <div className="stage-track">
                    {STAGE_ORDER.map((key, index) => (
                      <span
                        key={key}
                        className={`stage-step ${index <= stage.index ? 'reached' : ''} ${
                          index === stage.index ? 'current' : ''
                        }`}
                      >
                        <i />
                        {STAGES[key].label}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="bed-stats">
                  <div>
                    <span>Jumlah</span>
                    <strong>{bed.count} tanaman</strong>
                  </div>
                  <div>
                    <span>
                      <CalendarDays size={12} /> Estimasi panen
                    </span>
                    <strong>{inHarvest ? 'Sudah masuk masa panen' : harvestDate}</strong>
                  </div>
                  <div>
                    <span>Potensi hasil</span>
                    <strong>±{formatNumber(bed.count * YIELD_PER_PLANT)} kg</strong>
                  </div>
                </div>

                {bed.note && (
                  <p className="bed-note">
                    <Leaf size={13} /> {bed.note}
                  </p>
                )}
              </article>
            )
          })}
        </div>
      )}

      {modalOpen && (
        <Modal
          title={editing ? 'Edit Tanaman' : 'Tambah Tanaman'}
          subtitle={
            editing
              ? 'Perbarui data tanaman di bedeng ini.'
              : 'Isi data singkat. Fase tumbuh dihitung otomatis dari tanggal tanam.'
          }
          onClose={() => setModalOpen(false)}
        >
          <form className="form-grid" onSubmit={handleSubmit} noValidate>
            <label className="field field-full">
              <span>Nama bedeng / wadah</span>
              <input
                type="text"
                value={form.name}
                onChange={(event) => setForm({ ...form, name: event.target.value })}
                placeholder="Contoh: Bedeng Depan"
                maxLength={40}
                autoFocus
              />
            </label>

            <label className="field">
              <span>Varietas cabai</span>
              <select
                value={form.variety}
                onChange={(event) => setForm({ ...form, variety: event.target.value })}
              >
                {VARIETIES.map((variety) => (
                  <option key={variety}>{variety}</option>
                ))}
              </select>
            </label>

            <label className="field">
              <span>Jumlah tanaman</span>
              <input
                type="number"
                min={1}
                max={500}
                inputMode="numeric"
                value={form.count}
                onChange={(event) => setForm({ ...form, count: event.target.value })}
              />
            </label>

            <label className="field">
              <span>Tanggal tanam</span>
              <input
                type="date"
                value={form.plantedAt}
                max={todayISO()}
                onChange={(event) => setForm({ ...form, plantedAt: event.target.value })}
              />
            </label>

            <label className="field">
              <span>Lokasi</span>
              <input
                type="text"
                value={form.location}
                onChange={(event) => setForm({ ...form, location: event.target.value })}
                placeholder="Contoh: Pekarangan depan"
                maxLength={40}
              />
            </label>

            <label className="field field-full">
              <span>Catatan (opsional)</span>
              <textarea
                rows={2}
                value={form.note}
                onChange={(event) => setForm({ ...form, note: event.target.value })}
                placeholder="Contoh: Sudah dipasang ajir."
                maxLength={160}
              />
            </label>

            {error && <p className="form-error field-full">{error}</p>}

            <div className="modal-actions field-full">
              <button type="button" className="btn btn-ghost" onClick={() => setModalOpen(false)}>
                Batal
              </button>
              <button type="submit" className="btn btn-primary">
                {editing ? 'Simpan Perubahan' : 'Tambah Tanaman'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  )
}
