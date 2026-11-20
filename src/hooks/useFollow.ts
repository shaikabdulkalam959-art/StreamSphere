import { useState, useCallback } from 'react'
import { followService } from '@/services/followService'
import { useAuth } from '@/contexts/AuthContext'

export function useFollow(creatorId: string) {
  const { user } = useAuth()
  const [isFollowing, setIsFollowing] = useState(false)
  const [followerCount, setFollowerCount] = useState(0)
  const [loading, setLoading] = useState(false)

  const checkStatus = useCallback(async () => {
    if (!user) return
    setIsFollowing(await followService.isFollowing(user.$id, creatorId))
    setFollowerCount(await followService.getFollowerCount(creatorId))
  }, [user, creatorId])

  const handleFollow = useCallback(async () => {
    if (!user) return
    setLoading(true)
    try {
      await followService.follow(user.$id, creatorId)
      setIsFollowing(true)
      setFollowerCount((c) => c + 1)
    } catch (error: any) {
      console.error('Follow error:', error.message)
    } finally {
      setLoading(false)
    }
  }, [user, creatorId])

  const handleUnfollow = useCallback(async () => {
    if (!user) return
    setLoading(true)
    try {
      await followService.unfollow(user.$id, creatorId)
      setIsFollowing(false)
      setFollowerCount((c) => Math.max(0, c - 1))
    } catch (error: any) {
      console.error('Unfollow error:', error.message)
    } finally {
      setLoading(false)
    }
  }, [user, creatorId])

  return { isFollowing, followerCount, loading, handleFollow, handleUnfollow, checkStatus }
}