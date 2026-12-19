import { motion } from 'motion/react'

const ease = [0.22, 1, 0.36, 1]

/** Gentle fade-up when content scrolls into view. */
export function Reveal({ children, delay = 0, className, as = 'div', ...rest }) {
  const Tag = motion[as]
  return (
    <Tag
      className={className}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px 80px 0px' }}
      transition={{ duration: 0.5, delay, ease }}
      {...rest}
    >
      {children}
    </Tag>
  )
}

/** Splits a word into letters that flip up one after another. */
export function FlipWord({ text, className, delay = 0, as = 'h1' }) {
  const Tag = motion[as]
  return (
    <Tag className={className} aria-label={text} style={{ perspective: 600 }}>
      {[...text].map((ch, i) => (
        <motion.span
          key={i}
          aria-hidden="true"
          style={{ display: 'inline-block', transformOrigin: '50% 100%' }}
          initial={{ rotateX: -95, opacity: 0, y: 30 }}
          animate={{ rotateX: 0, opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: delay + i * 0.07, ease }}
        >
          {ch === ' ' ? ' ' : ch}
        </motion.span>
      ))}
    </Tag>
  )
}
