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
    title: 'Tutorial Budidaya Cabai',
    src: '/videos/tutorial-1.mp4',
  },
]

// Tambahkan ebook PDF di sini. File PDF disimpan di public/ebook/.
export const EBOOKS: EbookItem[] = [
  {
    id: 'ebook-1',
    title: 'Ebook Panduan Budidaya Cabai',
    src: '/ebook/ebook-1.pdf',
  },
]
