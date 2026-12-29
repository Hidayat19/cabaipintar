import { useState, type FormEvent } from 'react'
import {
  Bug,
  CalendarDays,
  Check,
  Clock,
  Droplets,
  ListChecks,
  Plus,
  Sprout,
  Trash2,
  Wrench,
} from 'lucide-react'
import type { CareTask, TaskType } from '../types'
import { TASK_TYPES } from '../data'
import { taskDateLabel, todayISO } from '../lib/garden'
import PageHead from '../components/PageHead'
import Modal from '../components/Modal'

interface ScheduleProps {
  tasks: CareTask[]
  onAdd: (task: CareTask) => void
  onToggle: (id: string) => void
  onDelete: (id: string) => void
  notify: (message: string) => void
}

type Filter = 'today' | 'upcoming' | 'done' | 'all'

const TASK_ICONS: Record<TaskType, typeof Droplets> = {
  siram: Droplets,
  pupuk: Sprout,
  hama: Bug,
  lain: Wrench,
}

const FILTER_LABELS: { key: Filter; label: string }[] = [
  { key: 'today', label: 'Hari Ini' },
  { key: 'upcoming', label: 'Akan Datang' },
  { key: 'done', label: 'Selesai' },
  { key: 'all', label: 'Semua' },
]

interface TaskForm {
  title: string
  type: TaskType
  date: string
  time: string
  note: string
}

function emptyForm(): TaskForm {
  return { title: '', type: 'siram', date: todayISO(), time: '07:00', note: '' }
}

export default function Schedule({ tasks, onAdd, onToggle, onDelete, notify }: ScheduleProps) {
  const [filter, setFilter] = useState<Filter>('today')
  const [modalOpen, setModalOpen] = useState(false)
  const [form, setForm] = useState<TaskForm>(emptyForm)
  const [error, setError] = useState('')

  const today = todayISO()
  const dueToday = tasks.filter((task) => task.date <= today)
  const dueDone = dueToday.filter((task) => task.done)
  const pendingToday = dueToday.filter((task) => !task.done)
  const upcoming = tasks.filter((task) => task.date > today && !task.done)
  const doneTasks = tasks.filter((task) => task.done)
  const percent = dueToday.length > 0 ? Math.round((dueDone.length / dueToday.length) * 100) : 0

  const counts: Record<Filter, number> = {
    today: pendingToday.length,
    upcoming: upcoming.length,
    done: doneTasks.length,
    all: tasks.length,
  }

  const visibleTasks = tasks
    .filter((task) => {
      if (filter === 'today') return task.date <= today && !task.done
      if (filter === 'upcoming') return task.date > today && !task.done
      if (filter === 'done') return task.done
      return true
    })
    .sort((a, b) => {
      if (a.done !== b.done) return a.done ? 1 : -1
      return a.date.localeCompare(b.date) || a.time.localeCompare(b.time)
    })

  function openAdd() {
    setForm(emptyForm())
    setError('')
    setModalOpen(true)
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    const title = form.title.trim()
    if (!title) {
      setError('Nama tugas wajib diisi.')
      return
    }
    if (!form.date || !form.time) {
      setError('Tanggal dan jam wajib diisi.')
      return
    }

    onAdd({
      id: `task-${Date.now()}`,
      title,
      type: form.type,
      date: form.date,
      time: form.time,
      done: false,
      note: form.note.trim() || undefined,
    })
    notify('Jadwal perawatan ditambahkan.')
    setModalOpen(false)
  }

  function handleDelete(task: CareTask) {
    onDelete(task.id)
    notify('Jadwal dihapus.')
  }

  return (
    <div className="page">
      <PageHead
        title="Jadwal Perawatan"
        subtitle="Atur waktu siram, pupuk, dan pemeriksaan hama agar tidak ada yang terlewat."
        action={
          <button type="button" className="btn btn-primary" onClick={openAdd}>
            <Plus size={18} /> Tambah Jadwal
          </button>
        }
      />

      <section className="schedule-summary card" aria-label="Ringkasan jadwal">
        <div className="schedule-progress">
          <div
            className="progress-ring"
            style={{ background: `conic-gradient(#24904a ${percent}%, #e6efe6 0)` }}
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={percent}
            aria-label="Persentase tugas jatuh tempo yang selesai"
          >
            <span>{percent}%</span>
          </div>
          <div>
            <h2>{percent === 100 && dueToday.length > 0 ? 'Semua tugas beres!' : 'Ritme perawatan hari ini'}</h2>
            <p>
              {dueToday.length > 0
                ? `${dueDone.length} dari ${dueToday.length} tugas jatuh tempo sudah selesai.`
                : 'Belum ada tugas jatuh tempo. Tambahkan jadwal baru bila perlu.'}
            </p>
          </div>
        </div>
        <div className="summary-stats">
          <div>
            <span>Perlu dikerjakan</span>
            <strong>{pendingToday.length}</strong>
          </div>
          <div>
            <span>Akan datang</span>
            <strong>{upcoming.length}</strong>
          </div>
          <div>
            <span>Selesai</span>
            <strong>{doneTasks.length}</strong>
          </div>
        </div>
      </section>

      <div className="filter-chips" role="tablist" aria-label="Filter jadwal">
        {FILTER_LABELS.map((item) => (
          <button
            key={item.key}
            type="button"
            role="tab"
            aria-selected={filter === item.key}
            className={`filter-chip ${filter === item.key ? 'active' : ''}`}
            onClick={() => setFilter(item.key)}
          >
            {item.label}
            <span>{counts[item.key]}</span>
          </button>
        ))}
      </div>

      {visibleTasks.length === 0 ? (
        <div className="empty-state card">
          <span className="empty-icon">
            {filter === 'done' ? <ListChecks size={30} /> : <CalendarDays size={30} />}
          </span>
          <h2>
            {filter === 'done'
              ? 'Belum ada tugas selesai'
              : filter === 'upcoming'
                ? 'Belum ada jadwal mendatang'
                : filter === 'today'
                  ? 'Tidak ada tugas yang menunggu'
                  : 'Jadwal masih kosong'}
          </h2>
          <p>
            {filter === 'today'
              ? 'Kerja bagus! Semua tugas hari ini sudah selesai atau memang belum dijadwalkan.'
              : 'Tambahkan jadwal perawatan baru agar rutinitas kebun tetap terjaga.'}
          </p>
          <button type="button" className="btn btn-primary" onClick={openAdd}>
            <Plus size={18} /> Tambah Jadwal
          </button>
        </div>
      ) : (
        <ul className="task-list">
          {visibleTasks.map((task) => {
            const Icon = TASK_ICONS[task.type]
            const isLate = !task.done && task.date < today
            return (
              <li key={task.id} className={`task-card card ${task.done ? 'is-done' : ''}`}>
                <button
                  type="button"
                  className={`task-check ${task.done ? 'checked' : ''}`}
                  aria-label={task.done ? `Tandai ${task.title} belum selesai` : `Selesaikan ${task.title}`}
                  aria-pressed={task.done}
                  onClick={() => onToggle(task.id)}
                >
                  {task.done && <Check size={16} strokeWidth={3} />}
                </button>
                <span className={`task-icon tone-${TASK_TYPES[task.type].color}`}>
                  <Icon size={20} />
                </span>
                <div className="task-body">
                  <h3>{task.title}</h3>
                  <div className="task-meta">
                    <span className={`type-pill tone-${TASK_TYPES[task.type].color}`}>
                      {TASK_TYPES[task.type].label}
                    </span>
                    <span className={`task-date ${isLate ? 'late' : ''}`}>
                      <CalendarDays size={13} /> {taskDateLabel(task.date, task.done)}
                    </span>
                    <span className="task-time">
                      <Clock size={13} /> {task.time}
                    </span>
                  </div>
                  {task.note && <p className="task-note">{task.note}</p>}
                </div>
                <button
                  type="button"
                  className="icon-btn soft danger task-delete"
                  onClick={() => handleDelete(task)}
                  aria-label={`Hapus ${task.title}`}
                >
                  <Trash2 size={16} />
                </button>
              </li>
            )
          })}
        </ul>
      )}

      {modalOpen && (
        <Modal
          title="Tambah Jadwal Perawatan"
          subtitle="Buat pengingat untuk kegiatan penting di kebun."
          onClose={() => setModalOpen(false)}
        >
          <form className="form-grid" onSubmit={handleSubmit} noValidate>
            <label className="field field-full">
              <span>Nama tugas</span>
              <input
                type="text"
                value={form.title}
                onChange={(event) => setForm({ ...form, title: event.target.value })}
                placeholder="Contoh: Pupuk NPK mingguan"
                maxLength={60}
                autoFocus
              />
            </label>

            <label className="field">
              <span>Jenis perawatan</span>
              <select
                value={form.type}
                onChange={(event) => setForm({ ...form, type: event.target.value as TaskType })}
              >
                {(Object.keys(TASK_TYPES) as TaskType[]).map((type) => (
                  <option key={type} value={type}>
                    {TASK_TYPES[type].label}
                  </option>
                ))}
              </select>
            </label>

            <label className="field">
              <span>Tanggal</span>
              <input
                type="date"
                value={form.date}
                onChange={(event) => setForm({ ...form, date: event.target.value })}
              />
            </label>

            <label className="field">
              <span>Jam</span>
              <input
                type="time"
                value={form.time}
                onChange={(event) => setForm({ ...form, time: event.target.value })}
              />
            </label>

            <label className="field field-full">
              <span>Catatan (opsional)</span>
              <textarea
                rows={2}
                value={form.note}
                onChange={(event) => setForm({ ...form, note: event.target.value })}
                placeholder="Contoh: Dosis 5 ml per liter air."
                maxLength={160}
              />
            </label>

            {error && <p className="form-error field-full">{error}</p>}

            <div className="modal-actions field-full">
              <button type="button" className="btn btn-ghost" onClick={() => setModalOpen(false)}>
                Batal
              </button>
              <button type="submit" className="btn btn-primary">
                Simpan Jadwal
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  )
}
