import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { User, Mail, Lock, ShieldAlert } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { useAuth } from '@/contexts/AuthContext'
import { isAppwriteConfigured } from '@/lib/appwrite'
import { useToast } from '@/hooks/useToast'

const schema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  username: z.string().min(3, 'Username must be at least 3 characters').max(20, 'Username too long'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
})

export default function Signup() {
  const [isLoading, setIsLoading] = useState(false)
  const navigate = useNavigate()
  const { register: registerAccount } = useAuth()
  const { showError, showSuccess } = useToast()

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
  })

  const onSubmit = async (data: z.infer<typeof schema>) => {
    setIsLoading(true)
    try {
      await registerAccount(data.name, data.email, data.password, data.username)
      showSuccess('Account created!')
      navigate('/')
    } catch (error: any) {
      showError('Signup failed', error.message)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-bg flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-gradient-to-br from-accent to-accent-secondary rounded-2xl flex items-center justify-center mx-auto mb-4">
            <span className="text-white font-bold text-2xl">S</span>
          </div>
          <h1 className="text-3xl font-bold text-text-main">Create account</h1>
          <p className="text-text-secondary">Join StreamSphere and start streaming</p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {!isAppwriteConfigured && (
            <p role="alert" className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-sm text-amber-200">
              Sign-up is not configured. Set your Appwrite endpoint, project ID, and database ID in <code>.env</code>, then restart the dev server.
            </p>
          )}
          <div>
            <label className="block text-sm font-medium text-text-secondary mb-2">Full Name</label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-text-secondary size-5" />
              <input
                {...register('name')}
                type="text"
                placeholder="John Doe"
                className="input-field pl-10"
              />
              {errors.name && <p className="text-live-red text-sm mt-1">{errors.name.message}</p>}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-text-secondary mb-2">Username</label>
            <div className="relative">
              <ShieldAlert className="absolute left-3 top-1/2 transform -translate-y-1/2 text-text-secondary size-5" />
              <input
                {...register('username')}
                type="text"
                placeholder="gamer123"
                className="input-field pl-10"
              />
              {errors.username && <p className="text-live-red text-sm mt-1">{errors.username.message}</p>}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-text-secondary mb-2">Email</label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-text-secondary size-5" />
              <input
                {...register('email')}
                type="email"
                placeholder="you@example.com"
                className="input-field pl-10"
              />
              {errors.email && <p className="text-live-red text-sm mt-1">{errors.email.message}</p>}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-text-secondary mb-2">Password</label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-text-secondary size-5" />
              <input
                {...register('password')}
                type="password"
                placeholder="••••••••"
                className="input-field pl-10"
              />
              {errors.password && <p className="text-live-red text-sm mt-1">{errors.password.message}</p>}
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading || !isAppwriteConfigured}
            className="w-full btn-primary py-4 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? 'Creating account...' : isAppwriteConfigured ? 'Create account' : 'Configure Appwrite to sign up'}
          </button>
        </form>

        <p className="text-center text-text-secondary mt-6">
          Already have an account?{' '}
          <Link to="/login" className="text-accent hover:underline font-medium">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  )
}