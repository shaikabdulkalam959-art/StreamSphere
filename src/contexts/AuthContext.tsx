import React, { createContext, useContext, useEffect, useState, useCallback } from 'react'
import { authService } from '@/services/authService'
import { profileService } from '@/services/profileService'
import { User, Profile, AuthState } from '@/types'

const AuthContext = createContext<AuthState | null>(null)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  const loadSession = useCallback(async () => {
    try {
      const currentUser = await authService.getCurrentUser()
      if (currentUser) {
        setUser(currentUser)
        const userProfile = await profileService.getByUserId(currentUser.$id)
        setProfile(userProfile || null)
      }
    } catch (error) {
      console.error('Failed to load session:', error)
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    loadSession()
  }, [loadSession])

  const login = useCallback(async (email: string, password: string) => {
    const userData = await authService.login(email, password)
    setUser(userData)
    try {
      const userProfile = await profileService.getByUserId(userData.$id)
      setProfile(userProfile || null)
    } catch (error) {
      setProfile(null)
      console.error('Signed in, but failed to load the user profile:', error)
    }
  }, [])

  const register = useCallback(async (name: string, email: string, password: string, username: string) => {
    const userData = await authService.register(name, email, password)
    setUser(userData)
    try {
      await profileService.create(userData.$id, username, name)
      const userProfile = await profileService.getByUserId(userData.$id)
      setProfile(userProfile || null)
    } catch (error) {
      setProfile(null)
      console.error('Account created, but the profile could not be saved:', error)
    }
  }, [])

  const logout = useCallback(async () => {
    await authService.logout()
    setUser(null)
    setProfile(null)
  }, [])

  const updateProfile = useCallback(async (data: Partial<Profile>) => {
    if (!user) throw new Error('No authenticated user')
    await profileService.update(user.$id, data)
    const updated = await profileService.getByUserId(user.$id)
    setProfile(updated || null)
  }, [user])

  const value: AuthState = {
    user,
    profile,
    isAuthenticated: !!user,
    isLoading,
    login,
    register,
    logout,
    updateProfile,
    loadProfile: loadSession,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}