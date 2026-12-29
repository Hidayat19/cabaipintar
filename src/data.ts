import type {
  CareTask,
  FinanceState,
  GardenBed,
  HarvestRecord,
  Market,
  PlanState,
  StageKey,
  TaskType,
} from './types'
import { addDays, toISODate, todayISO } from './lib/garden'

export const STAGES: Record<
  StageKey,
  { label: string; range: string; start: number; end: number }
> = {
  persemaian: { label: 'Persemaian', range: 'Hari 0–14', start: 0, end: 14 },
  vegetatif: { label: 'Vegetatif', range: 'Hari 15–45', start: 15, end: 45 },
  generatif: { label: 'Generatif', range: 'Hari 46–75', start: 46, end: 75 },
  panen: { label: 'Panen', range: 'Hari 76+', start: 76, end: 120 },
}

export const STAGE_ORDER: StageKey[] = [
  'persemaian',
  'vegetatif',
  'generatif',
  'panen',
]

export const VARIETIES = [
  'Cabai Rawit',
  'Cabai Merah Keriting',
  'Cabai Merah Besar',
  'Cabai Hijau',
]

export const TASK_TYPES: Record<
  TaskType,
  { label: string; color: string }
> = {
  siram: { label: 'Penyiraman', color: 'sky' },
  pupuk: { label: 'Pemupukan', color: 'lime' },
  hama: { label: 'Cek hama', color: 'coral' },
  lain: { label: 'Perawatan', color: 'amber' },
}

export interface CareGuide {
  id: string
  title: string
  subtitle: string
  image: string
  frequency: string
  details: string[]
}

export const CARE_GUIDES: CareGuide[] = [
  {
    id: 'siram',
    title: 'Penyiraman',
    subtitle: 'Waktu & takaran yang tepat',
    image: '/images/care-siram.jpg',
    frequency: '1–2× sehari',
    details: [
      'Siram pagi atau sore saat permukaan tanah mulai terasa kering.',
      'Cukup air sampai tanah lembap di sekitar akar, jangan sampai tergenang.',
      'Saat musim hujan, pastikan bedeng punya saluran air yang lancar.',
    ],
  },
  {
    id: 'pupuk',
    title: 'Pemupukan',
    subtitle: 'Jenis, dosis, dan jadwal',
    image: '/images/care-pupuk.jpg',
    frequency: '7–10 hari sekali',
    details: [
      'Pupuk dasar: gunakan pupuk kandang matang atau kompos saat mengolah lahan.',
      'Fase vegetatif: beri pupuk NPK seimbang setiap 7–10 hari.',
      'Fase generatif: tambah kalium agar bunga dan buah kuat. Ikuti dosis pada kemasan.',
    ],
  },
  {
    id: 'hama',
    title: 'Pengendalian Hama',
    subtitle: 'Cara aman & efektif',
    image: '/images/care-hama.jpg',
    frequency: '2–3× seminggu',
    details: [
      'Periksa balik daun pada pagi hari. Hama sering bersembunyi di sana.',
      'Angkat dan musnahkan hama yang terlihat. Pasang perangkap kuning bila perlu.',
      'Jika serangan meluas, semprot pestisida nabati atau kimia sesuai dosis kemasan.',
    ],
  },
  {
    id: 'rutin',
    title: 'Perawatan Berkala',
    subtitle: 'Langkah perawatan rutin',
    image: '/images/care-rutin.jpg',
    frequency: 'Setiap minggu',
    details: [
      'Pasang ajir saat tanaman mulai tinggi agar batang tidak roboh.',
      'Pangkas tunas air yang tumbuh di bawah cabang utama berbentuk Y.',
      'Cabut gulma dan buang daun sakit dari sekitar bedeng.',
    ],
  },
]

export interface StageGuide {
  stage: StageKey
  title: string
  summary: string
  tips: string[]
}

export const STAGE_GUIDES: StageGuide[] = [
  {
    stage: 'persemaian',
    title: 'Siapkan bibit yang kuat',
    summary: 'Benih berkualitas adalah fondasi panen yang lebat.',
    tips: [
      'Rendam benih dalam air hangat selama 2–4 jam sebelum disemai.',
      'Campur tanah, kompos, dan arang sekam dengan perbandingan 1:1:1.',
      'Buka naungan bertahap setelah bibit berdaun 4–5 helai.',
    ],
  },
  {
    stage: 'vegetatif',
    title: 'Bangun akar dan daun yang sehat',
    summary: 'Tanaman sedang tumbuh cepat. Jaga air, nutrisi, dan kebersihan bedeng.',
    tips: [
      'Pindahkan bibit ke polybag atau bedeng saat berdaun 4–5 helai.',
      'Siram rutin dan beri pupuk nitrogen secukupnya.',
      'Pasang ajir dan periksa hama di balik daun.',
    ],
  },
  {
    stage: 'generatif',
    title: 'Jaga bunga dan bakal buah',
    summary: 'Bunga mulai muncul. Nutrisi dan kelembapan harus stabil.',
    tips: [
      'Cukupi air, tetapi hindari tanah tergenang.',
      'Tambahkan pupuk kalium untuk membantu pembentukan buah.',
      'Kendalikan kutu kebul dan thrips agar bunga tidak mudah rontok.',
    ],
  },
  {
    stage: 'panen',
    title: 'Petik buah matang dengan benar',
    summary: 'Panen di waktu yang tepat menjaga kualitas dan harga jual.',
    tips: [
      'Petik buah yang merah merata beserta tangkainya.',
      'Lakukan panen pada pagi hari agar buah segar dan tahan lama.',
      'Catat berat dan harga jual di menu Catatan Panen.',
    ],
  },
]

export const MARKET_OPTIONS: {
  name: Market
  description: string
  tip: string
}[] = [
  {
    name: 'Pasar Tradisional',
    description: 'Penjualan harian, pembeli ramai.',
    tip: 'Jual dengan grade campur agar cepat habis. Datang lebih pagi dan jaga kebersihan buah.',
  },
  {
    name: 'Reseller & Agen',
    description: 'Volume besar, pembayaran rutin.',
    tip: 'Konsistensi berat dan kualitas adalah kunci. Sepakati jadwal kirim dan kemasan yang rapi.',
  },
  {
    name: 'Online & Medsos',
    description: 'Jual langsung ke konsumen.',
    tip: 'Foto produk yang cerah, tulis berat bersih dengan jelas, dan buka pre-order panen.',
  },
  {
    name: 'Restoran & Katering',
    description: 'Harga lebih stabil, pesanan tetap.',
    tip: 'Tawarkan kualitas seragam dan pengiriman rutin. Mulai dari restoran kecil di sekitar rumah.',
  },
]

export const CHECKLIST_ITEMS: {
  id: string
  title: string
  description: string
}[] = [
  {
    id: 'survey',
    title: 'Riset harga pasar',
    description: 'Cek harga cabai di pasar atau grup jual beli sebelum menanam.',
  },
  {
    id: 'land',
    title: 'Siapkan lahan & bedeng',
    description: 'Pastikan lahan mendapat sinar matahari dan punya saluran air.',
  },
  {
    id: 'seeds',
    title: 'Pilih benih unggul',
    description: 'Beli benih bersertifikat dari toko pertanian terpercaya.',
  },
  {
    id: 'schedule',
    title: 'Atur jadwal perawatan',
    description: 'Isi jadwal siram, pupuk, dan cek hama di aplikasi.',
  },
  {
    id: 'packing',
    title: 'Siapkan kemasan & timbangan',
    description: 'Gunakan wadah berventilasi dan timbangan yang akurat.',
  },
  {
    id: 'buyer',
    title: 'Kunci pembeli pertama',
    description: 'Hubungi calon pembeli sebelum panen tiba.',
  },
]

export const DEFAULT_PLAN: PlanState = {
  market: 'Pasar Tradisional',
  checklist: {
    survey: true,
    land: true,
  },
}

export const DEFAULT_FINANCE: FinanceState = {
  plants: 18,
  yieldPerPlant: 1.2,
  pricePerKg: 40000,
  costPerPlant: 8500,
  otherCost: 75000,
}

export function createDefaultData(): {
  beds: GardenBed[]
  tasks: CareTask[]
  harvests: HarvestRecord[]
  finance: FinanceState
  plan: PlanState
} {
  const today = todayISO()
  const beds: GardenBed[] = [
    {
      id: 'bed-depan',
      name: 'Bedeng Depan',
      variety: 'Cabai Rawit',
      plantedAt: addDays(today, -32),
      count: 12,
      location: 'Pekarangan depan',
      note: 'Sudah dipasang ajir dan dipangkas tunas airnya.',
    },
    {
      id: 'bed-polybag',
      name: 'Polybag Belakang',
      variety: 'Cabai Merah Keriting',
      plantedAt: addDays(today, -9),
      count: 6,
      location: 'Teras belakang',
      note: 'Bibit dari persemaian sendiri.',
    },
  ]

  const tasks: CareTask[] = [
    {
      id: 'task-siram',
      title: 'Siram bedeng pagi',
      type: 'siram',
      date: today,
      time: '06:30',
      done: false,
      note: 'Siram di pangkal tanaman, cukup sampai tanah lembap.',
    },
    {
      id: 'task-hama',
      title: 'Cek hama di balik daun',
      type: 'hama',
      date: today,
      time: '16:00',
      done: false,
      note: 'Fokus pada daun muda dan balik daun.',
    },
    {
      id: 'task-pupuk',
      title: 'Pupuk NPK cair',
      type: 'pupuk',
      date: addDays(today, 1),
      time: '07:00',
      done: false,
      note: 'Dosis 5 ml per liter air. Siram di sekitar akar.',
    },
    {
      id: 'task-ajir',
      title: 'Pasang ajir tanaman muda',
      type: 'lain',
      date: addDays(today, 3),
      time: '08:00',
      done: false,
      note: 'Untuk polybag belakang yang mulai tinggi.',
    },
    {
      id: 'task-selesai',
      title: 'Bersihkan gulma bedeng',
      type: 'lain',
      date: addDays(today, -1),
      time: '07:30',
      done: true,
    },
  ]

  const harvests: HarvestRecord[] = [
    {
      id: 'harvest-1',
      date: toISODate(new Date(new Date().getFullYear(), new Date().getMonth(), new Date().getDate() - 21)),
      bedName: 'Bedeng Belakang (musim lalu)',
      weightKg: 6.5,
      pricePerKg: 38000,
      grade: 'A',
      note: 'Panen musim sebelumnya. Buah merah merata.',
    },
    {
      id: 'harvest-2',
      date: toISODate(new Date(new Date().getFullYear(), new Date().getMonth(), new Date().getDate() - 14)),
      bedName: 'Bedeng Belakang (musim lalu)',
      weightKg: 1.2,
      pricePerKg: 32000,
      grade: 'B',
      note: 'Hasil panen terakhir, ukuran sedikit tidak seragam.',
    },
  ]

  return {
    beds,
    tasks,
    harvests,
    finance: DEFAULT_FINANCE,
    plan: DEFAULT_PLAN,
  }
}
