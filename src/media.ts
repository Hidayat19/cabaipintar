export interface VideoItem {
  id: string
  title: string
  description?: string
  src: string
  poster?: string
}

export interface EbookItem {
  id: string
  title: string
  description?: string
  src: string
}

// Tambahkan video tutorial di sini. File video disimpan di public/videos/.
export const TUTORIAL_VIDEOS: VideoItem[] = [
  {
    id: 'tutorial-1',
    title: 'Semai Benih Anti Busuk (Hari 0–10)',
    src: '/videos/Tutorial-Cabai-1.mp4',
  },
  {
    id: 'tutorial-2',
    title: 'Media Polybag & Lahan 6 m²',
    src: '/videos/Tutorial-Cabai-2.mp4',
  },
  {
    id: 'tutorial-3',
    title: 'Pindah Tanam & Potong Pucuk',
    src: '/videos/Tutorial-Cabai-3.mp4',
  },
  {
    id: 'tutorial-4',
    title: 'Racik Pupuk Bahan Dapur & Cara Kocor',
    src: '/videos/Tutorial-Cabai-4.mp4',
  },
  {
    id: 'tutorial-5',
    title: 'Daun Kering, Hama & Bunga Rontok',
    src: '/videos/Tutorial-Cabai-5.mp4',
  },
  {
    id: 'tutorial-6',
    title: 'Cara Petik & Rawat Pascapanen',
    src: '/videos/Tutorial-Cabai-6.mp4',
  },
]

// Tambahkan ebook PDF di sini. File PDF disimpan di public/ebook/.
export const EBOOKS: EbookItem[] = [
  {
    id: 'ebook-1',
    title: 'Panen Cabai Rawit Modal Polybag',
    description:
      'Panduan praktis menanam cabai rawit di lahan sempit, dari persiapan hingga panen berulang.',
    src: '/ebook/Farm-Secret-Panen-Cabai-Modal-Polybag.pdf',
  },
]
