import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowRight, CheckSquare2 } from 'lucide-react'
import toast from 'react-hot-toast'
import { registerSchema } from '../validations/auth.schemas'
import { useAuth } from '../hooks/useAuth'

export default function Register() {
  const { register: createAccount } = useAuth()
  const navigate = useNavigate()
  const [requestError, setRequestError] = useState('')
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({ resolver: zodResolver(registerSchema) })

  async function submit(details) {
    setRequestError('')
    try {
      await createAccount(details)
      toast.success('Your workspace is ready')
      navigate('/dashboard', { replace: true })
    } catch (error) {
      setRequestError(error.message)
    }
  }

  return (
    <main className="auth-page">
      <aside className="auth-aside">
        <Link className="brand" to="/register"><span className="brand-mark"><CheckSquare2 size={19} /></span> daymark</Link>
        <div className="auth-aside-copy"><div className="eyebrow">Start with one clear step</div><h1>Build a rhythm that feels like yours.</h1><p>Give your ideas a home, set a gentle priority, and see your progress take shape.</p></div>
        <div className="auth-aside-foot">A calm place to get things done.</div>
      </aside>
      <section className="auth-main">
        <div className="auth-card">
          <Link className="mobile-auth-brand" to="/register"><span className="brand-mark"><CheckSquare2 size={17} /></span> daymark</Link>
          <div className="eyebrow">Create your space</div><h2>Get started</h2><p>Set up your personal task workspace.</p>
          {requestError && <div className="auth-message" role="alert">{requestError}</div>}
          <form className="auth-form" onSubmit={handleSubmit(submit)} noValidate>
            <div className="field"><label htmlFor="name">Your name</label><input id="name" autoComplete="name" placeholder="Taylor Example" {...register('name')} aria-invalid={Boolean(errors.name)} />{errors.name && <span className="field-error" role="alert">{errors.name.message}</span>}</div>
            <div className="field"><label htmlFor="email">Email address</label><input id="email" type="email" autoComplete="email" placeholder="you@example.com" {...register('email')} aria-invalid={Boolean(errors.email)} />{errors.email && <span className="field-error" role="alert">{errors.email.message}</span>}</div>
            <div className="field"><label htmlFor="password">Password</label><input id="password" type="password" autoComplete="new-password" placeholder="At least 12 characters" {...register('password')} aria-invalid={Boolean(errors.password)} />{errors.password && <span className="field-error" role="alert">{errors.password.message}</span>}</div>
            <button type="submit" className="button-primary" disabled={isSubmitting}>{isSubmitting ? 'Creating account…' : <>Create account <ArrowRight size={15} /></>}</button>
          </form>
          <div className="auth-switch">Already have an account? <Link to="/login">Sign in</Link></div>
        </div>
      </section>
    </main>
  )
}