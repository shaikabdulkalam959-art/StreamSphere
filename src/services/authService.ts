import { account, isAppwriteConfigured } from '@/lib/appwrite'
import { User } from '@/types'

function getAuthErrorMessage(error: unknown): string {
  const message = error instanceof Error ? error.message : 'Authentication request failed'
  if (/not accessible in this region|correct endpoint/i.test(message)) {
    return 'This Appwrite project is in a different region. Copy the API Endpoint from this project’s Appwrite settings into VITE_APPWRITE_ENDPOINT in .env, then restart the dev server.'
  }
  return message
}

function requireAppwriteConfiguration(): void {
  if (!isAppwriteConfigured) {
    throw new Error(
      'Sign-in needs Appwrite configuration. Copy .env.example to .env, set your Appwrite endpoint, project ID, and database ID, then restart the dev server.'
    )
  }
}

export const authService = {
  async register(name: string, email: string, password: string): Promise<User> {
    try {
      requireAppwriteConfiguration()
      const response = await account.create('unique()', email, password, name)
      await account.createEmailPasswordSession(email, password)
      return {
        $id: response.$id,
        name: response.name,
        email: response.email,
      }
    } catch (error) {
      throw new Error(getAuthErrorMessage(error))
    }
  },

  async login(email: string, password: string): Promise<User> {
    try {
      requireAppwriteConfiguration()
      await account.createEmailPasswordSession(email, password)
      const user = await account.get()
      return {
        $id: user.$id,
        name: user.name,
        email: user.email,
      }
    } catch (error) {
      throw new Error(getAuthErrorMessage(error))
    }
  },

  async logout(): Promise<void> {
    try {
      await account.deleteSession('current')
    } catch (error: any) {
      throw new Error(error.message || 'Logout failed')
    }
  },

  async getCurrentUser(): Promise<User | null> {
    if (!isAppwriteConfigured) return null

    try {
      const user = await account.get()
      return {
        $id: user.$id,
        name: user.name,
        email: user.email,
      }
    } catch (error: any) {
      return null
    }
  },

  async updateName(name: string): Promise<void> {
    try {
      await account.updateName(name)
    } catch (error: any) {
      throw new Error(error.message || 'Failed to update name')
    }
  },

  async updateEmail(email: string, password: string): Promise<void> {
    try {
      await account.updateEmail(email, password)
    } catch (error: any) {
      throw new Error(error.message || 'Failed to update email')
    }
  },

  async updatePassword(password: string, oldPassword: string): Promise<void> {
    try {
      await account.updatePassword(password, oldPassword)
    } catch (error: any) {
      throw new Error(error.message || 'Failed to update password')
    }
  },

  async sendPasswordReset(email: string): Promise<void> {
    try {
      await account.createRecovery(email, window.location.origin)
    } catch (error: any) {
      throw new Error(error.message || 'Failed to send password reset')
    }
  },
}