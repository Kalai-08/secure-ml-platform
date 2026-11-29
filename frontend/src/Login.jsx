import { useState } from "react";
import { api } from "./api";

export default function Login({onLogin, onSwitch, notice}){
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [error, setError] = useState("")
    const [loading, setLoading] = useState(false)

    async function handleSubmit(e) {
        e.preventDefault();
        setError("");
        setLoading(true);
        
        try{
            const data = await api("/auth/login",{
                method: "POST",
                form: {username: email, password: password}
            })

            onLogin(data.access_token)
        }catch(err){
            setError(
                err.status === 429
                    ? "Too many failed attempts. Try again in 15 minutes."
                    : err.message
            )
        }finally{
            setLoading(false)
        }
    }

    return(
        <div className="auth-page">
        <form onSubmit={handleSubmit} className="auth-card">
            <div className="brand">
                <span className="brand-mark">◆</span>
                Secure ML Platform
            </div>
            <h1>Sign in</h1>
            <p className="auth-subtitle">Welcome back. Enter your credentials to continue.</p>
            {notice && <div className="alert alert-success">{notice}</div>}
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
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="input"
                />
            </label>
            {error && <div className="alert alert-error">{error}</div>}
            <button type="submit" disabled={loading} className="btn btn-primary btn-block">
                {loading ? "Signing in..." : "Sign in"}
            </button>
            <p className="auth-footer">
                No account?{" "}
                <button type="button" onClick={onSwitch} className="btn-link">
                    Create one
                </button>
            </p>
        </form>
        </div>
    );
}