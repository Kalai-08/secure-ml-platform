import { useState } from "react";
import { api } from "./api";

const FIELDS = [
    ["mean_radius", "Mean radius"],
    ["mean_texture", "Mean texture"],
    ["mean_perimeter", "Mean perimeter"],
    ["mean_area", "Mean area"]
]

export default function Predict({token}){
    const [values, setValues] = useState({
        mean_radius: "",
        mean_texture: "",
        mean_perimeter: "",
        mean_area: ""
    })

    const [result, setResult] = useState(null)
    const [error, setError] = useState("")
    const [loading, setLoading] = useState(false)

    async function handleSubmit(e){
        e.preventDefault()
        setLoading(true)
        setError(null)

        try {
            const body = Object.fromEntries(
                FIELDS.map(([key]) => [key, Number(values[key])])
            )

            const data = await api("/predict",
                 {
                    method : "POST",
                    body,
                    token
                 }
            )

            setResult(data)
        } catch (err) {
            setError(
                err.status === 403
                    ? "You don't have permission to run prediction."
                    : err.message
            )
        }finally{
            setLoading(false)
        }
    }

    return (
        <form onSubmit={handleSubmit}>
            <div className="card-header">
                <h2>Tumor prediction</h2>
                <p>Enter the cell nucleus measurements to classify the sample.</p>
            </div>
            <div className="field-grid">
            {FIELDS.map(([key, label]) => (
                <label key={key} className="field">
                <span className="field-label">{label}</span>
                <input
                    type="number"
                    step="any"
                    required
                    value={values[key]}
                    onChange={(e) => setValues({ ...values, [key]: e.target.value })}
                    className="input"
                />
                </label>
            ))}
            </div>
            {error && <div className="alert alert-error">{error}</div>}
            <button type="submit" disabled={loading} className="btn btn-primary">
                {loading ? "Predicting..." : "Predict"}
            </button>
            {result && (
                <div className={`result result-${result.prediction}`}>
                    <div>
                        <div className="result-label">Result</div>
                        <div className="result-value">{result.prediction}</div>
                    </div>
                    <div className="result-prob">
                        <div className="result-label">Probability benign</div>
                        <div className="result-value">
                            {(result.probability_benign * 100).toFixed(2)}%
                        </div>
                    </div>
                </div>
            )}
        </form>
    );
}
