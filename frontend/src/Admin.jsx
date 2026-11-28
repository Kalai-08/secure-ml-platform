import { useEffect, useState } from "react";
import { api } from "./api"

export default function Admin({token}){
    const [users, setUsers] = useState([])
    const [error, setError] = useState("")

    useEffect(() => {
        api("/admin/users", {token})
         .then(setUsers)
         .catch((err) => setError(err.message))
    },[token])

    return (
        <div>
        <h2>Users (admin only)</h2>
        {error && <p style={{ color: "crimson" }}>{error}</p>}
        <table border="1" cellPadding="6" style={{ borderCollapse: "collapse" }}>
            <thead>
            <tr>
                <th>ID</th>
                <th>Email</th>
                <th>Role</th>
            </tr>
            </thead>
            <tbody>
            {users.map((u) => (
                <tr key={u.id}>
                <td>{u.id}</td>
                <td>{u.email}</td>
                <td>{u.role}</td>
                </tr>
            ))}
            </tbody>
        </table>
        </div>
  );
}