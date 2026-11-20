import { motion } from 'framer-motion'

interface LoadingSkeletonProps {
  className?: string
  width?: string | number
  height?: string | number
}

export function LoadingSkeleton({ className, width = '100%', height = '20px' }: LoadingSkeletonProps) {
  return (
    <motion.div
      animate={{ opacity: [0.4, 1, 0.4] }}
      transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
      className={`animate-pulse bg-gradient-to-r from-white/10 via-white/20 to-white/10 rounded-lg ${className}`}
      style={{ width, height }}
    />
  )
}

interface StreamSkeletonProps {}

export function StreamSkeleton({}: StreamSkeletonProps) {
  return (
    <div className="stream-card flex flex-col gap-3">
      <div className="aspect-video bg-card/50 rounded-xl overflow-hidden">
        <LoadingSkeleton width="100%" height="100%" />
      </div>
      <LoadingSkeleton width="60%" height="16px" />
      <LoadingSkeleton width="100%" height="16px" />
      <div className="flex items-center gap-2">
        <LoadingSkeleton width="20px" height="20px" className="rounded-full" />
        <LoadingSkeleton width="40%" height="14px" />
      </div>
    </div>
  )
}