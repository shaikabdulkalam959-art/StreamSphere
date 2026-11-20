import { Search, Tv } from 'lucide-react'
import { motion } from 'framer-motion'

interface EmptyStateProps {
  title: string
  description: string
  icon: React.ReactNode
  actionText?: string
  actionHref?: string
}

export function EmptyState({
  title,
  description,
  icon,
  actionText,
  actionHref,
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <motion.div
        animate={{ y: [0, -10, 0] }}
        transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
        className="w-24 h-24 bg-card rounded-full flex items-center justify-center mb-6 border border-white/10"
      >
        {icon}
      </motion.div>
      <h3 className="text-xl font-semibold text-text-main mb-2">{title}</h3>
      <p className="text-text-secondary max-w-xs mb-6">{description}</p>
      {actionText && actionHref && (
        <a
          href={actionHref}
          className="px-6 py-2 bg-accent text-white rounded-lg font-medium hover:bg-accent-secondary transition-colors"
        >
          {actionText}
        </a>
      )}
    </div>
  )
}

export function EmptyStreams() {
  return (
    <EmptyState
      title="No live streams"
      description="Check back later for live content"
      icon={<Tv size={32} className="text-text-secondary" />}
      actionText="Browse Categories"
      actionHref="/categories"
    />
  )
}

export function EmptySearch() {
  return (
    <EmptyState
      title="No results found"
      description="Try searching for a different channel or game"
      icon={<Search size={32} className="text-text-secondary" />}
    />
  )
}