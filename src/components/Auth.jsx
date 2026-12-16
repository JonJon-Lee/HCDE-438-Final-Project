import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
} from 'firebase/auth'
import { auth } from '../firebase'

const errorMessages = {
  'auth/email-already-in-use': 'An account with that email already exists. Try logging in.',
  'auth/invalid-email': 'That email address is not valid.',
  'auth/weak-password': 'Password must be at least 6 characters.',
  'auth/invalid-credential': 'Email or password is incorrect.',
  'auth/wrong-password': 'Email or password is incorrect.',
  'auth/user-not-found': 'Email or password is incorrect.',
  'auth/too-many-requests': 'Too many attempts. Wait a moment and try again.',
}

export function AuthBar({ user }) {
  if (user) {
    return (
      <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap', marginBottom: 12 }}>
        <span>Signed in as {user.email}</span>
        <button onClick={() => signOut(auth)}>Log out</button>
      </div>
    )
  }

  return (
    <div style={{ display: 'flex', gap: 12, marginBottom: 12 }}>
      <Link to="/login">Log in</Link>
      <Link to="/signup">Sign up</Link>
    </div>
  )
}

export function AuthForm({ mode }) {
  const isSignup = mode === 'signup'
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')

    if (isSignup && password !== confirm) {
      setError('Passwords do not match.')
      return
    }

    setBusy(true)
    try {
      if (isSignup) {
        await createUserWithEmailAndPassword(auth, email, password)
      } else {
        await signInWithEmailAndPassword(auth, email, password)
      }
      navigate('/')
    } catch (err) {
      console.error('Auth error:', err)
      setError(errorMessages[err.code] || 'Something went wrong. Please try again.')
      setBusy(false)
    }
  }

  return (
    <div className="box" style={{ maxWidth: 380, margin: '0 auto' }}>
      <h2>{isSignup ? 'Sign up' : 'Log in'}</h2>
      <form onSubmit={handleSubmit}>
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          style={{ display: 'block', marginBottom: 8 }}
        />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          minLength={6}
          style={{ display: 'block', marginBottom: 8 }}
        />
        {isSignup && (
          <input
            type="password"
            placeholder="Confirm password"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            required
            minLength={6}
            style={{ display: 'block', marginBottom: 8 }}
          />
        )}
        <button type="submit" disabled={busy}>
          {isSignup ? 'Create account' : 'Log in'}
        </button>
      </form>

      {error && <p className="error">{error}</p>}

      <p className="note">
        {isSignup ? (
          <>Already have an account? <Link to="/login">Log in</Link></>
        ) : (
          <>Need an account? <Link to="/signup">Sign up</Link></>
        )}
      </p>
      <p className="note">
        <Link to="/">Back to the palette tool</Link>
      </p>
    </div>
  )
}
