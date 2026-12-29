import { useEffect, useState } from 'react'
import type { LucideIcon } from 'lucide-react'
import {
  BarChart3,
  BookOpenText,
  BriefcaseBusiness,
  CalendarCheck2,
  Calculator,
  CheckCircle2,
  ClipboardList,
  Home as HomeIcon,
  Lightbulb,
  Lock,
  Sprout,
} from 'lucide-react'
import type {
  CareTask,
  FinanceState,
  GardenBed,
  HarvestRecord,
  Market,
  PlanState,
  View,
} from './types'
import { DEFAULT_FINANCE, DEFAULT_PLAN, createDefaultData } from './data'
import Logo from './components/Logo'
import Home from './pages/Home'
import Garden from './pages/Garden'
import Schedule from './pages/Schedule'
import Guide from './pages/Guide'
import Profit from './pages/Profit'
import Harvest from './pages/Harvest'
import Plan from './pages/Plan'

interface AppData {
  beds: GardenBed[]
  tasks: CareTask[]
  harvests: HarvestRecord[]
  finance: FinanceState
  plan: PlanState
}

interface NavItem {
  view: View
  label: string
  icon: LucideIcon
}

const STORAGE_KEY = 'cabaipintar:v1'

const NAV_MAIN: NavItem[] = [
  { view: 'home', label: 'Beranda', icon: HomeIcon },
  { view: 'garden', label: 'Kebun Saya', icon: Sprout },
  { view: 'schedule', label: 'Jadwal Perawatan', icon: CalendarCheck2 },
  { view: 'guide', label: 'Panduan & Deteksi', icon: BookOpenText },
]

const NAV_BUSINESS: NavItem[] = [
  { view: 'profit', label: 'Hitung Keuntungan', icon: Calculator },
  { view: 'harvest', label: 'Catatan Panen', icon: ClipboardList },
  { view: 'plan', label: 'Rencana Usaha', icon: BriefcaseBusiness },
]

const BOTTOM_NAV: { view: View; label: string; icon: LucideIcon; match: View[] }[] = [
  { view: 'home', label: 'Beranda', icon: HomeIcon, match: ['home'] },
  { view: 'garden', label: 'Kebun', icon: Sprout, match: ['garden'] },
  { view: 'schedule', label: 'Jadwal', icon: CalendarCheck2, match: ['schedule'] },
  { view: 'guide', label: 'Panduan', icon: BookOpenText, match: ['guide'] },
  { view: 'profit', label: 'Usaha', icon: BarChart3, match: ['profit', 'harvest', 'plan'] },
]

const PAGE_TITLES: Record<View, string> = {
  home: 'Beranda',
  garden: 'Kebun Saya',
  schedule: 'Jadwal Perawatan',
  guide: 'Panduan & Deteksi',
  profit: 'Hitung Keuntungan',
  harvest: 'Catatan Panen',
  plan: 'Rencana Usaha',
}

function loadData(): AppData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as { version?: number; data?: Partial<AppData> }
      if (parsed?.version === 1 && parsed.data) {
        return {
          ...createDefaultData(),
          ...parsed.data,
          finance: { ...DEFAULT_FINANCE, ...(parsed.data.finance ?? {}) },
          plan: {
            ...DEFAULT_PLAN,
            ...(parsed.data.plan ?? {}),
            checklist: { ...DEFAULT_PLAN.checklist, ...(parsed.data.plan?.checklist ?? {}) },
          },
        }
      }
    }
  } catch {
    // Data rusak atau storage tidak tersedia: mulai dari data contoh.
  }
  return createDefaultData()
}

export default function App() {
  const [data, setData] = useState<AppData>(loadData)
  const [view, setView] = useState<View>('home')
  const [toast, setToast] = useState<{ id: number; message: string } | null>(null)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ version: 1, data }))
    } catch {
      // Penyimpanan lokal bisa penuh atau diblokir; aplikasi tetap berjalan.
    }
  }, [data])

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
    document.title = `${PAGE_TITLES[view]} · CabaiPintar`
  }, [view])

  useEffect(() => {
    if (!toast) return
    const timer = window.setTimeout(() => setToast(null), 2800)
    return () => window.clearTimeout(timer)
  }, [toast])

  function notify(message: string) {
    setToast({ id: Date.now(), message })
  }

  function addBed(bed: GardenBed) {
    setData((prev) => ({ ...prev, beds: [...prev.beds, bed] }))
  }

  function updateBed(bed: GardenBed) {
    setData((prev) => ({
      ...prev,
      beds: prev.beds.map((item) => (item.id === bed.id ? bed : item)),
    }))
  }

  function deleteBed(id: string) {
    setData((prev) => ({ ...prev, beds: prev.beds.filter((bed) => bed.id !== id) }))
  }

  function addTask(task: CareTask) {
    setData((prev) => ({ ...prev, tasks: [...prev.tasks, task] }))
  }

  function toggleTask(id: string) {
    setData((prev) => ({
      ...prev,
      tasks: prev.tasks.map((task) =>
        task.id === id ? { ...task, done: !task.done } : task,
      ),
    }))
  }

  function deleteTask(id: string) {
    setData((prev) => ({ ...prev, tasks: prev.tasks.filter((task) => task.id !== id) }))
  }

  function addHarvest(record: HarvestRecord) {
    setData((prev) => ({ ...prev, harvests: [...prev.harvests, record] }))
  }

  function deleteHarvest(id: string) {
    setData((prev) => ({
      ...prev,
      harvests: prev.harvests.filter((record) => record.id !== id),
    }))
  }

  function updateFinance(finance: FinanceState) {
    setData((prev) => ({ ...prev, finance }))
  }

  function changeMarket(market: Market) {
    setData((prev) => ({ ...prev, plan: { ...prev.plan, market } }))
  }

  function toggleCheck(id: string) {
    setData((prev) => ({
      ...prev,
      plan: {
        ...prev.plan,
        checklist: { ...prev.plan.checklist, [id]: !prev.plan.checklist[id] },
      },
    }))
  }

  const gardenPlants = data.beds.reduce((total, bed) => total + bed.count, 0)
  const bedNames = data.beds.map((bed) => bed.name)

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <button
          type="button"
          className="brand-btn"
          onClick={() => setView('home')}
          aria-label="CabaiPintar — ke Beranda"
        >
          <Logo />
        </button>
        <p className="sidebar-intro">Teman setia merawat cabai, dari benih sampai panen.</p>

        <nav className="side-nav" aria-label="Navigasi utama">
          <span className="nav-group-label">Menu Utama</span>
          {NAV_MAIN.map((item) => {
            const Icon = item.icon
            return (
              <button
                key={item.view}
                type="button"
                className={`side-link ${view === item.view ? 'active' : ''}`}
                aria-current={view === item.view ? 'page' : undefined}
                onClick={() => setView(item.view)}
              >
                <span className="side-link-icon">
                  <Icon size={19} />
                </span>
                {item.label}
              </button>
            )
          })}

          <span className="nav-group-label">Usaha Tani</span>
          {NAV_BUSINESS.map((item) => {
            const Icon = item.icon
            const active = view === item.view
            return (
              <button
                key={item.view}
                type="button"
                className={`side-link ${active ? 'active' : ''}`}
                aria-current={active ? 'page' : undefined}
                onClick={() => setView(item.view)}
              >
                <span className="side-link-icon">
                  <Icon size={19} />
                </span>
                {item.label}
              </button>
            )
          })}
        </nav>

        <div className="side-tip">
          <img src="/images/seedlings.jpg" alt="" />
          <div className="side-tip-content">
            <span>
              <Lightbulb size={13} /> Tips hari ini
            </span>
            <p>Periksa balik daun pada pagi hari. Hama sering bersembunyi di sana.</p>
          </div>
        </div>

        <div className="side-foot">
          <Lock size={13} /> Data tersimpan di perangkat ini
        </div>
      </aside>

      <div className="app-body">
        <header className="mobile-header">
          <button
            type="button"
            className="brand-btn"
            onClick={() => setView('home')}
            aria-label="CabaiPintar — ke Beranda"
          >
            <Logo />
          </button>
          <span className="saved-chip">
            <CheckCircle2 size={14} /> Tersimpan
          </span>
        </header>

        <main className="main">
          <div className="page-wrap" key={view}>
            {view === 'home' && (
              <Home
                beds={data.beds}
                tasks={data.tasks}
                onNavigate={setView}
                onToggleTask={toggleTask}
              />
            )}
            {view === 'garden' && (
              <Garden
                beds={data.beds}
                onAdd={addBed}
                onUpdate={updateBed}
                onDelete={deleteBed}
                notify={notify}
              />
            )}
            {view === 'schedule' && (
              <Schedule
                tasks={data.tasks}
                onAdd={addTask}
                onToggle={toggleTask}
                onDelete={deleteTask}
                notify={notify}
              />
            )}
            {view === 'guide' && <Guide />}
            {view === 'profit' && (
              <Profit
                finance={data.finance}
                onChange={updateFinance}
                onNavigate={setView}
                gardenPlants={gardenPlants}
              />
            )}
            {view === 'harvest' && (
              <Harvest
                harvests={data.harvests}
                bedNames={bedNames}
                defaultPrice={data.finance.pricePerKg}
                onAdd={addHarvest}
                onDelete={deleteHarvest}
                onNavigate={setView}
                notify={notify}
              />
            )}
            {view === 'plan' && (
              <Plan
                plan={data.plan}
                finance={data.finance}
                onMarketChange={changeMarket}
                onToggleCheck={toggleCheck}
                onNavigate={setView}
              />
            )}
          </div>
        </main>
      </div>

      <nav className="bottom-nav" aria-label="Navigasi bawah">
        {BOTTOM_NAV.map((item) => {
          const Icon = item.icon
          const active = item.match.includes(view)
          return (
            <button
              key={item.view}
              type="button"
              className={`bottom-link ${active ? 'active' : ''}`}
              aria-current={active ? 'page' : undefined}
              onClick={() => setView(item.view)}
            >
              <span className="bottom-icon">
                <Icon size={21} />
              </span>
              {item.label}
            </button>
          )
        })}
      </nav>

      {toast && (
        <div className="toast" role="status" key={toast.id}>
          <CheckCircle2 size={18} /> {toast.message}
        </div>
      )}
    </div>
  )
}
