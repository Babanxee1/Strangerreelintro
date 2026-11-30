import { ConnectKitButton } from 'connectkit'
import { motion } from 'framer-motion'
import { Reel } from '@/components/Reel'
import { PhotoCard } from '@/components/PhotoCard'
import { usePhoto } from '@/hooks/usePhoto'
import { TipCard } from '@/components/TipCard'
import { PROFILE } from '@/profile'

export default function App() {
  const { photo, error, upload, remove } = usePhoto()
  return (
    <div className="min-h-dvh px-4 pb-24 pt-5">
      <div className="mx-auto max-w-3xl">
        <header className="mb-5 flex items-center justify-between gap-3">
          <div>
            <div className="mono text-[11px] uppercase tracking-[0.14em]" style={{ color: 'var(--subtle)' }}>
              Intro reel
            </div>
            <h1 className="display text-xl font-bold" style={{ color: 'var(--ink)' }}>
              {PROFILE.name}
            </h1>
          </div>
          <ConnectKitButton />
        </header>

        <motion.main
          className="flex flex-col gap-4"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: [0.25, 0.1, 0.25, 1] }}
        >
          <PhotoCard photo={photo} error={error} onUpload={(f) => void upload(f)} onRemove={remove} />
          <Reel photo={photo} />
          <p className="px-1 text-xs text-pretty" style={{ color: 'var(--muted)' }}>
            Tap Music on to hear the soundtrack, synthesized live in your browser. Edit <span className="mono">src/profile.ts</span> to make the reel yours.
          </p>
          <TipCard />
        </motion.main>
      </div>
    </div>
  )
}
