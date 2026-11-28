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
    <form onSubmit={handleSubmit} style={{ maxWidth: 360, margin: "80px auto" }}>
      <h1>Create account</h1>
      <input
        type="email"
        placeholder="Email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        required
        style={{ display: "block", width: "100%", marginBottom: 12 }}
      />
      <input
        type="password"
        placeholder="Password (min 8 characters)"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        required
        minLength={8}
        maxLength={128}
        style={{ display: "block", width: "100%", marginBottom: 12 }}
      />
      <input
        type="password"
        placeholder="Confirm password"
        value={confirm}
        onChange={(e) => setConfirm(e.target.value)}
        required
        style={{ display: "block", width: "100%", marginBottom: 12 }}
      />
      {error && <p style={{ color: "crimson" }}>{error}</p>}
      <button type="submit" disabled={loading}>
        {loading ? "Creating..." : "Create account"}
      </button>
      <p>
        Already have an account?{" "}
        <button type="button" onClick={onSwitch}>
          Sign in
        </button>
      </p>
    </form>
  );
}