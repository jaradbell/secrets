/**
 * The provider's colors leaking from behind a rectangular frame — the
 * rounded-rect cousin of the porthole's shader glow (BrandGlow). A slow
 * conic sweep of the palette, clipped to the frame's silhouette and
 * blurred, so the frame hides all of it but the rim: uneven, with dark
 * stretches between the colors.
 */
import { motion } from 'framer-motion'

const EASE = [0.32, 0.72, 0, 1] as const

export function FrameGlow({
  colors,
  at,
  reduced,
  radius = 38,
}: {
  colors: string[]
  /** Seconds from mount at which the glow blooms in. */
  at: number
  reduced: boolean
  /** Corner radius of the glow's silhouette (frame radius + its 12px reach). */
  radius?: number
}) {
  const c = (i: number) => colors[i % colors.length]
  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none absolute overflow-hidden"
      style={{ inset: -12, borderRadius: radius, filter: 'blur(20px)' }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 0.95 }}
      transition={{ delay: at, duration: reduced ? 0.3 : 1.1, ease: EASE }}
    >
      <motion.div
        className="absolute"
        style={{
          inset: '-45%',
          background: `conic-gradient(from 200deg, ${c(0)} 0%, transparent 13%, ${c(1)} 29%, ${c(1)} 37%, transparent 52%, ${c(2)} 67%, transparent 82%, ${c(0)} 100%)`,
        }}
        animate={reduced ? undefined : { rotate: 360 }}
        transition={{ duration: 30, repeat: Infinity, ease: 'linear' }}
      />
    </motion.div>
  )
}
