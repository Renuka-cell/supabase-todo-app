import { useState } from 'react'
import { useRouter } from 'next/router'
import Link from 'next/link'
import { supabase } from '../utils/supabaseClient'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const router = useRouter()

  async function handleLogin() {
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (!error) {
      router.push('/')
    } else {
      alert(error.message)
    }
  }

  return (
    <div className="container">
      <h1>Login</h1>

      <input
        type="email"
        placeholder="Email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />

      <div style={{ position: 'relative' }}>
        <input
          type={showPassword ? 'text' : 'password'}
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <span
          onClick={() => setShowPassword(!showPassword)}
          style={{
            position: 'absolute',
            right: '12px',
            top: '14px',
            cursor: 'pointer',
          }}
        >
          {showPassword ? '🙈' : '👁️'}
        </span>
      </div>

      <button className="primary" onClick={handleLogin}>
        Login
      </button>

      <hr style={{ margin: '20px 0' }} />
      <center>
      <button onClick={() => supabase.auth.signInWithOAuth({ provider: 'google' })}>
         Continue with Google
      </button>
      <br></br>
      <br></br>
      <button onClick={() => supabase.auth.signInWithOAuth({ provider: 'github' })}>
         Continue with GitHub
      </button>
      </center>
      <p style={{ marginTop: '15px', textAlign: 'center' }}>
        Don&apos;t have an account? <Link href="/signup">Sign up</Link>
      </p>
    </div>
  )
}

