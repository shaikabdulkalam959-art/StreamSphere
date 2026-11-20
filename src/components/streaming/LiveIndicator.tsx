import { motion } from 'framer-motion'

interface LiveIndicatorProps {
  className?: string
  size?: 'sm' | 'md' | 'lg'
}

export function LiveIndicator({ className = '', size = 'sm' }: LiveIndicatorProps) {
  const sizeStyles = {
    sm: 'w-2 h-2',
    md: 'w-3 h-3',
    lg: 'w-4 h-4',
  }

  return (
    <motion.div
      animate={{ opacity: [0.6, 1, 0.6] }}
      transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
      className={`bg-live-red rounded-full ${sizeStyles[size]} ${className}`}
    />
  )
}

interface StreamStatusBadgeProps {
  isLive: boolean
}

export function StreamStatusBadge({ isLive }: StreamStatusBadgeProps) {
  return (
    <span className="flex items-center gap-1.5 px-2 py-1 rounded-full text-xs font-bold border">
      {isLive ? (
        <>
          <LiveIndicator size="sm" />
          <span className="text-live-red border-live-red">LIVE</span>
        </>
      ) : (
        <>
          <div className="w-2 h-2 rounded-full bg-gray-600" />
          <span className="text-text-secondary border-gray-600">OFFLINE</span>
        </>
      )}
    </span>
  )
}