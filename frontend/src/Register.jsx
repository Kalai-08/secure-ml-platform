import { useState } from "react";
import { api } from "./api";

export default function Register({onDone, onSwitch}){
    // onDone switches to login page 
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [confirm, setConfirm] = useState("")
    const [error, setError] = useState("")
    const [loading, setLoading] = useState(false)

    async function handleSubmit(e) {
        e.preventDefault();
        setError("")

        if(password !== confirm){
            setError("Password do not match.")
            return
        }
        setLoading(true)

        try {
            await api("/auth/register",
                {
                    method : "POST",
                    body: {email, password}
                }
            )
            onDone()
        } catch (err) {
            setError(err.message)
        }finally{
            setLoading(false)
        }
    }

    return (
    <div className="auth-page">
    <form onSubmit={handleSubmit} className="auth-card">
      <div className="brand">
        <span className="brand-mark">◆</span>
        Secure ML Platform
      </div>
      <h1>Create account</h1>
      <p className="auth-subtitle">Sign up to get started.</p>
      <label className="field">
        <span className="field-label">Email</span>
        <input
          type="email"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          className="input"
        />
      </label>
      <label className="field">
        <span className="field-label">Password</span>
        <input
          type="password"
          placeholder="Min 8 characters"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          minLength={8}
          maxLength={128}
          className="input"
        />
      </label>
      <label className="field">
        <span className="field-label">Confirm password</span>
        <input
          type="password"
          placeholder="Re-enter password"
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          required
          className="input"
        />
      </label>
      {error && <div className="alert alert-error">{error}</div>}
      <button type="submit" disabled={loading} className="btn btn-primary btn-block">
        {loading ? "Creating..." : "Create account"}
      </button>
      <p className="auth-footer">
        Already have an account?{" "}
        <button type="button" onClick={onSwitch} className="btn-link">
          Sign in
        </button>
      </p>
    </form>
    </div>
  );
}