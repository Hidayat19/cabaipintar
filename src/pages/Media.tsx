import { useEffect, useState } from 'react'
import {
  Download,
  ExternalLink,
  FileText,
  PlayCircle,
  Video,
} from 'lucide-react'
import PageHead from '../components/PageHead'
import { EBOOKS, TUTORIAL_VIDEOS } from '../media'

type Status = 'checking' | 'ok' | 'missing'

async function checkFile(src: string, prefix: string): Promise<Status> {
  try {
    const res = await fetch(src, { method: 'HEAD' })
    const type = res.headers.get('content-type') ?? ''
    return res.ok && type.startsWith(prefix) ? 'ok' : 'missing'
  } catch {
    return 'missing'
  }
}

export default function Media() {
  const [status, setStatus] = useState<Record<string, Status>>({})

  useEffect(() => {
    let active = true
    const jobs: Promise<void>[] = []

    TUTORIAL_VIDEOS.forEach((item) => {
      jobs.push(
        checkFile(item.src, 'video/').then((result) => {
          if (active) setStatus((prev) => ({ ...prev, [item.src]: result }))
        }),
      )
    })

    EBOOKS.forEach((item) => {
      jobs.push(
        checkFile(item.src, 'application/pdf').then((result) => {
          if (active) setStatus((prev) => ({ ...prev, [item.src]: result }))
        }),
      )
    })

    Promise.all(jobs)
    return () => {
      active = false
    }
  }, [])

  return (
    <div className="page page-media">
      <PageHead title="Tutorial & Ebook" />

      <section className="media-section" aria-labelledby="video-title">
        <div className="section-title-row">
          <h2 id="video-title">Video Tutorial</h2>
        </div>
        {TUTORIAL_VIDEOS.length === 0 ? (
          <div className="media-empty card">
            <Video size={26} />
            <strong>Belum ada video tutorial</strong>
          </div>
        ) : (
          <div className="video-grid">
            {TUTORIAL_VIDEOS.map((item) => {
              const state = status[item.src] ?? 'checking'
              if (state === 'missing') {
                return (
                  <div key={item.id} className="media-missing card">
                    <span className="media-missing-icon">
                      <PlayCircle size={26} />
                    </span>
                    <strong>{item.title}</strong>
                    <span>
                      File belum tersedia. Letakkan video di{' '}
                      <code>{item.src.replace(/^\//, 'public/')}</code>
                    </span>
                  </div>
                )
              }
              return (
                <article key={item.id} className="video-card card">
                  <div className="media-card-head">
                    <span className="media-card-icon tone-coral">
                      <PlayCircle size={19} />
                    </span>
                    <div>
                      <h3>{item.title}</h3>
                      {item.description && <p>{item.description}</p>}
                    </div>
                  </div>
                  <video
                    className="video-player"
                    controls
                    playsInline
                    preload="metadata"
                    poster={item.poster}
                    src={item.src}
                  >
                    Browser Anda tidak mendukung pemutar video.
                  </video>
                </article>
              )
            })}
          </div>
        )}
      </section>

      <section className="media-section" aria-labelledby="ebook-title">
        <div className="section-title-row">
          <h2 id="ebook-title">Ebook</h2>
        </div>
        {EBOOKS.length === 0 ? (
          <div className="media-empty card">
            <FileText size={26} />
            <strong>Belum ada ebook</strong>
          </div>
        ) : (
          EBOOKS.map((item) => {
            const state = status[item.src] ?? 'checking'
            if (state === 'missing') {
              return (
                <div key={item.id} className="media-missing card">
                  <span className="media-missing-icon">
                    <FileText size={26} />
                  </span>
                  <strong>{item.title}</strong>
                  <span>
                    File belum tersedia. Letakkan PDF di{' '}
                    <code>{item.src.replace(/^\//, 'public/')}</code>
                  </span>
                </div>
              )
            }
            return (
              <article key={item.id} className="ebook-card card">
                <div className="ebook-head">
                  <div className="media-card-head">
                    <span className="media-card-icon tone-violet">
                      <FileText size={19} />
                    </span>
                    <div>
                      <h3>{item.title}</h3>
                      {item.description && <p>{item.description}</p>}
                    </div>
                  </div>
                  <div className="ebook-actions">
                    <a
                      className="btn btn-secondary btn-sm"
                      href={item.src}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <ExternalLink size={15} /> Buka di Tab Baru
                    </a>
                    <a className="btn btn-primary btn-sm" href={item.src} download>
                      <Download size={15} /> Unduh PDF
                    </a>
                  </div>
                </div>
                {state === 'ok' && (
                  <iframe
                    className="ebook-frame"
                    src={item.src}
                    title={item.title}
                  />
                )}
              </article>
            )
          })
        )}
      </section>
    </div>
  )
}
