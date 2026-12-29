import { STAGES, STAGE_ORDER } from '../data'
import type { FinanceState, GardenBed, StageKey } from '../types'

export const HARVEST_START_DAY = 76
export const CYCLE_DAYS = 90
export const YIELD_PER_PLANT = 1.2

export function pad2(value: number): string {
  return String(value).padStart(2, '0')
}

export function toISODate(date: Date): string {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`
}

export function todayISO(): string {
  return toISODate(new Date())
}

export function parseISODate(iso: string): Date {
  const [year, month, day] = iso.split('-').map(Number)
  return new Date(year, (month || 1) - 1, day || 1)
}

export function addDays(iso: string, days: number): string {
  const date = parseISODate(iso)
  date.setDate(date.getDate() + days)
  return toISODate(date)
}

export function daysSince(iso: string): number {
  const start = parseISODate(iso)
  const now = parseISODate(todayISO())
  return Math.max(0, Math.round((now.getTime() - start.getTime()) / 86400000))
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}

export function getStageKey(days: number): StageKey {
  if (days <= STAGES.persemaian.end) return 'persemaian'
  if (days <= STAGES.vegetatif.end) return 'vegetatif'
  if (days <= STAGES.generatif.end) return 'generatif'
  return 'panen'
}

export function getStage(days: number): {
  key: StageKey
  label: string
  range: string
  index: number
} {
  const key = getStageKey(days)
  return {
    key,
    label: STAGES[key].label,
    range: STAGES[key].range,
    index: STAGE_ORDER.indexOf(key),
  }
}

export function getCycleProgress(days: number): number {
  return clamp(Math.round((days / CYCLE_DAYS) * 100), 3, 100)
}

export function getRecommendation(stage: StageKey): {
  title: string
  body: string
  guideStage: StageKey
} {
  switch (stage) {
    case 'persemaian':
      return {
        title: 'Rawat Bibit di Fase Persemaian',
        body: 'Jaga kelembapan media semai dan beri naungan secukupnya. Bibit yang kuat adalah awal panen yang lebat.',
        guideStage: 'persemaian',
      }
    case 'vegetatif':
      return {
        title: 'Rawat Tanaman di Fase Vegetatif',
        body: 'Jaga kelembapan tanah, cek hama di balik daun, dan beri pupuk sesuai jadwal. Tanaman sehat, panen lebih maksimal.',
        guideStage: 'vegetatif',
      }
    case 'generatif':
      return {
        title: 'Jaga Nutrisi di Fase Generatif',
        body: 'Tanaman mulai berbuah. Cukupi air dan kalium, lalu lindungi bunga dari hama dan penyakit.',
        guideStage: 'generatif',
      }
    case 'panen':
      return {
        title: 'Petik Buah di Fase Panen',
        body: 'Panen buah yang sudah matang, lalu catat hasilnya. Pangkas sisa tanaman agar bedeng tetap bersih.',
        guideStage: 'panen',
      }
  }
}

export function getPrimaryBed(beds: GardenBed[]): GardenBed | null {
  if (beds.length === 0) return null
  return [...beds].sort((a, b) => daysSince(b.plantedAt) - daysSince(a.plantedAt))[0]
}

export function getPotentialKg(beds: GardenBed[]): number {
  return beds.reduce((total, bed) => total + bed.count * YIELD_PER_PLANT, 0)
}

export function formatNumber(value: number, digits = 1): string {
  return new Intl.NumberFormat('id-ID', {
    minimumFractionDigits: 0,
    maximumFractionDigits: digits,
  }).format(Number.isFinite(value) ? value : 0)
}

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(Number.isFinite(value) ? value : 0)
}

export function formatDate(
  iso: string,
  options: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short', year: 'numeric' },
): string {
  return new Intl.DateTimeFormat('id-ID', options).format(parseISODate(iso))
}

export function formatLongDate(date = new Date()): string {
  return new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date)
}

export function formatRelativeDate(iso: string): string {
  const today = todayISO()
  if (iso === today) return 'Hari ini'
  if (iso === addDays(today, 1)) return 'Besok'
  if (iso === addDays(today, -1)) return 'Kemarin'
  return formatDate(iso, { weekday: 'short', day: 'numeric', month: 'short' })
}

export function taskDateLabel(iso: string, done: boolean): string {
  const today = todayISO()
  if (done) return formatDate(iso, { day: 'numeric', month: 'short' })
  if (iso < today) return `Terlambat · ${formatDate(iso, { day: 'numeric', month: 'short' })}`
  return formatRelativeDate(iso)
}

export function getGreeting(date = new Date()): string {
  const hour = date.getHours()
  if (hour < 11) return 'Selamat pagi'
  if (hour < 15) return 'Selamat siang'
  if (hour < 18) return 'Selamat sore'
  return 'Selamat malam'
}

export interface FinanceResult {
  productionKg: number
  revenue: number
  totalCost: number
  profit: number
  margin: number
  rcRatio: number
  breakEvenPrice: number
  breakEvenKg: number
  profitPerPlant: number
}

export function calcFinance(finance: FinanceState): FinanceResult {
  const plants = Math.max(0, finance.plants)
  const productionKg = plants * Math.max(0, finance.yieldPerPlant)
  const revenue = productionKg * Math.max(0, finance.pricePerKg)
  const totalCost = plants * Math.max(0, finance.costPerPlant) + Math.max(0, finance.otherCost)
  const profit = revenue - totalCost
  const margin = revenue > 0 ? (profit / revenue) * 100 : 0
  const rcRatio = totalCost > 0 ? revenue / totalCost : 0
  const breakEvenPrice = productionKg > 0 ? totalCost / productionKg : 0
  const breakEvenKg = finance.pricePerKg > 0 ? totalCost / finance.pricePerKg : 0
  const profitPerPlant = plants > 0 ? profit / plants : 0
  return {
    productionKg,
    revenue,
    totalCost,
    profit,
    margin,
    rcRatio,
    breakEvenPrice,
    breakEvenKg,
    profitPerPlant,
  }
}
