import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'

export default function NewCall() {
  const [managers, setManagers] = useState([])
  const [managerId, setManagerId] = useState('')
  const [transcript, setTranscript] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    fetch('/api/managers').then(r => r.json()).then(data => {
      setManagers(data)
      if (data.length > 0) setManagerId(data[0].id)
    })
  }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!managerId || !transcript.trim()) return
    setLoading(true)
    try {
      const res = await fetch('/api/calls', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ manager_id: Number(managerId), transcript }),
      })
      const data = await res.json()
      navigate(`/calls/${data.call_id}`)
    } catch (err) {
      alert('Ошибка при анализе звонка')
      setLoading(false)
    }
  }

  return (
    <>
      <h1>Новый звонок</h1>
      <div className="form-card">
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Менеджер</label>
            <select value={managerId} onChange={e => setManagerId(e.target.value)}>
              {managers.map(m => (
                <option key={m.id} value={m.id}>{m.name}</option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label>Транскрипт звонка</label>
            <textarea
              value={transcript}
              onChange={e => setTranscript(e.target.value)}
              placeholder="Менеджер: Добрый день, компания Планета ТОП...&#10;Клиент: Здравствуйте..."
            />
          </div>
          <button className="btn" type="submit" disabled={loading || !transcript.trim()}>
            {loading
              ? <span className="loading-dots"><span></span><span></span><span></span></span>
              : 'Анализировать'}
          </button>
        </form>
      </div>
      {loading && (
        <div className="loader">
          <div className="loader-pulse" />
          AI анализирует звонок, это может занять несколько секунд...
        </div>
      )}
    </>
  )
}
