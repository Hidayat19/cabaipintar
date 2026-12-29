export type View =
  | 'home'
  | 'garden'
  | 'schedule'
  | 'guide'
  | 'media'
  | 'profit'
  | 'harvest'
  | 'plan'

export type StageKey = 'persemaian' | 'vegetatif' | 'generatif' | 'panen'
export type TaskType = 'siram' | 'pupuk' | 'hama' | 'lain'
export type Grade = 'A' | 'B' | 'C'

export interface GardenBed {
  id: string
  name: string
  variety: string
  plantedAt: string
  count: number
  location: string
  note?: string
}

export interface CareTask {
  id: string
  title: string
  type: TaskType
  date: string
  time: string
  done: boolean
  note?: string
}

export interface HarvestRecord {
  id: string
  date: string
  bedName: string
  weightKg: number
  pricePerKg: number
  grade: Grade
  note?: string
}

export interface FinanceState {
  plants: number
  yieldPerPlant: number
  pricePerKg: number
  costPerPlant: number
  otherCost: number
}

export type Market =
  | 'Pasar Tradisional'
  | 'Reseller & Agen'
  | 'Online & Medsos'
  | 'Restoran & Katering'

export interface PlanState {
  market: Market
  checklist: Record<string, boolean>
}

export interface DetectionResult {
  key: 'spot' | 'curl' | 'healthy' | 'unclear'
  title: string
  severity: string
  confidence: number
  summary: string
  actions: string[]
}
