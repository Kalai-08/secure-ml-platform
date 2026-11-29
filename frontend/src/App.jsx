import { useEffect, useState} from "react";
import { api } from "./api"
import Login from "./Login"
import Register from "./Register";
import Predict from "./Predict"
import Admin from "./Admin";

export default function App(){
    const [token, setToken] = useState(() => sessionStorage.getItem("token"))
    const [user, setUser] = useState(null)
    const [mode, setMode] = useState("login")
    const [notice, setNotice] = useState("")

    useEffect(()=>{
        if(!token) return;
        api("/auth/me", {token})
         .then(setUser)
         .catch(() => {
            sessionStorage.removeItem("token");
            setToken(null)
         })
    },[token])

    function handleLogin(newToken){
        sessionStorage.setItem("token", newToken)
        setToken(newToken)
        setNotice("")
    }

    function logout(){
        sessionStorage.removeItem("token")
        setToken(null)
        setUser(null)
        setMode("login")
    }

    if(!token){
      if(mode === "register"){
        return(
          <Register
            onDone={() => {
              setNotice("Account created. Please sign in.")
              setMode("login")
            }}
            onSwitch={() => setMode("login")}
          />
        )
      }
        return(
          <Login
            onLogin={handleLogin}
            onSwitch ={() => {
              setNotice("")
              setMode("register")
            }}
            notice={notice}
          />
        )
    }
    
    if(!user) return <p className="loading">Loading...</p>

    const canPredict = user.role === "analyst" || user.role == "admin"
    const isAdmin = user.role === "admin"

    return (
    <>
      <header className="topbar">
        <div className="topbar-inner">
          <div className="brand">
            <span className="brand-mark">◆</span>
            Secure ML Platform
          </div>
          <div className="user-chip">
            <span className="user-email">{user.email}</span>
            <span className="badge">{user.role}</span>
            <button className="btn btn-ghost" onClick={logout}>Log out</button>
          </div>
        </div>
      </header>
      <main className="container">
        <div className="page-header">
          <h1>Welcome, {user.email}</h1>
          <p>Role: {user.role}</p>
        </div>
        {canPredict ? (
          <section className="card">
            <Predict token={token} />
          </section>
        ) : (
          <div className="alert alert-info">
            Your role ({user.role}) cannot run predictions. Ask an admin to upgrade it.
          </div>
        )}
        {isAdmin && (
          <section className="card">
            <Admin token={token} currentUserId={user.id}/>
          </section>
        )}
      </main>
    </>
  );
}