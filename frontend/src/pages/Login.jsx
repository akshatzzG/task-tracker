import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowRight, CheckSquare2 } from 'lucide-react'
import toast from 'react-hot-toast'
import { loginSchema } from '../validations/auth.schemas'
import { useAuth } from '../hooks/useAuth'

export default function Login() {
  const { login, authError } = useAuth()
  const navigate = useNavigate()
  const [requestError, setRequestError] = useState('')
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({ resolver: zodResolver(loginSchema) })

  async function submit(credentials) {
    setRequestError('')
    try {
      await login(credentials)
      toast.success('Welcome back')
      navigate('/dashboard', { replace: true })
    } catch (error) {
      setRequestError(error.message)
    }
  }

  return (
    <main className="auth-page">
      <aside className="auth-aside">
        <Link className="brand" to="/login"><span className="brand-mark"><CheckSquare2 size={19} /></span> daymark</Link>
        <div className="auth-aside-copy"><div className="eyebrow">A clearer kind of productive</div><h1>Make room for the work that matters.</h1><p>Bring your priorities into focus, move one thing forward, and leave the noise behind.</p></div>
        <div className="auth-aside-foot">A calm place to get things done.</div>
      </aside>
      <section className="auth-main">
        <div className="auth-card">
          <Link className="mobile-auth-brand" to="/login"><span className="brand-mark"><CheckSquare2 size={17} /></span> daymark</Link>
          <div className="eyebrow">Your workspace</div><h2>Welcome back</h2><p>Sign in to pick up where you left off.</p>
          {(requestError || authError) && <div className="auth-message" role="alert">{requestError || authError}</div>}
          <form className="auth-form" onSubmit={handleSubmit(submit)} noValidate>
            <div className="field"><label htmlFor="email">Email address</label><input id="email" type="email" autoComplete="email" placeholder="you@example.com" {...register('email')} aria-invalid={Boolean(errors.email)} />{errors.email && <span className="field-error" role="alert">{errors.email.message}</span>}</div>
            <div className="field"><label htmlFor="password">Password</label><input id="password" type="password" autoComplete="current-password" placeholder="Your password" {...register('password')} aria-invalid={Boolean(errors.password)} />{errors.password && <span className="field-error" role="alert">{errors.password.message}</span>}</div>
            <button type="submit" className="button-primary" disabled={isSubmitting}>{isSubmitting ? 'Signing in…' : <>Sign in <ArrowRight size={15} /></>}</button>
          </form>
          <div className="auth-switch">New to Daymark? <Link to="/register">Create an account</Link></div>
        </div>
      </section>
    </main>
  )
}