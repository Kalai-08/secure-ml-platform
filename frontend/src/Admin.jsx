import { useEffect, useState } from "react";
import { api } from "./api"

const ROLES = ["viewer", "admin", "analyst"]

export default function Admin({token, currentUserId}){
    const [users, setUsers] = useState([])
    const [error, setError] = useState("")
    const [selected, setSelected] = useState({})
    const [message, setMessage] = useState("")
    const [savingId, setSavingId] = useState(null)

    useEffect(() => {
        api("/admin/users", {token})
         .then(setUsers)
         .catch((err) => setError(err.message))
    },[token])

    async function saveRole(u){
        setError("")
        setMessage("")
        setSavingId(u.id)

        try {
            const updated = await api(`/admin/users/${u.id}/role`,
                {
                    method: "PATCH",
                    body: {role: selected[u.id]},
                    token
                }
            )
            setUsers((list) => list.map((x) => (x.id === updated.id ? updated : x)))
            setSelected((s) =>{
                const copy ={...s}
                delete copy[u.id]
                return copy
            })
            setMessage(`${updated.email} is now ${updated.role}.`)
        } catch (err) {
            setError(err.message)
        }finally{
            setSavingId(null)
        }
    }
    
    return (
    <div>
      <h2>Users (admin only)</h2>
      {error && <p style={{ color: "crimson" }}>{error}</p>}
      {message && <p style={{ color: "green" }}>{message}</p>}
      <table border="1" cellPadding="6" style={{ borderCollapse: "collapse" }}>
        <thead>
          <tr>
            <th>ID</th>
            <th>Email</th>
            <th>Role</th>
            <th>Change role</th>
          </tr>
        </thead>
        <tbody>
          {users.map((u) => {
            const current = selected[u.id] ?? u.role;
            const changed = current !== u.role;
            return (
              <tr key={u.id}>
                <td>{u.id}</td>
                <td>{u.email}</td>
                <td>{u.role}</td>
                <td>
                  {u.id === currentUserId ? (
                    <em>(you)</em>
                  ) : (
                    <>
                      <select
                        value={current}
                        onChange={(e) =>
                          setSelected({ ...selected, [u.id]: e.target.value })
                        }
                      >
                        {ROLES.map((r) => (
                          <option key={r} value={r}>
                            {r}
                          </option>
                        ))}
                      </select>{" "}
                      <button
                        onClick={() => saveRole(u)}
                        disabled={!changed || savingId === u.id}
                      >
                        {savingId === u.id ? "Saving..." : "Save"}
                      </button>
                    </>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}