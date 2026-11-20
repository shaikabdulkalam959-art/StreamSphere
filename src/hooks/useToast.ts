import { useCallback } from 'react'
import { toast } from 'sonner'

export function useToast() {
  const showSuccess = useCallback((message: string, description?: string) => {
    toast.success(message, { description })
  }, [])

  const showError = useCallback((message: string, description?: string) => {
    toast.error(message, { description })
  }, [])

  const showInfo = useCallback((message: string, description?: string) => {
    toast.info(message, { description })
  }, [])

  return { toast, showSuccess, showError, showInfo }
}