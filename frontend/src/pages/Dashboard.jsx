import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'

function scoreColor(score) {
  if (score >= 75) return 'score-green'
  if (score >= 50) return 'score-yellow'
  return 'score-red'
}

function scoreTextColor(score) {
  if (score >= 75) return '#27ae60'
  if (score >= 50) return '#f39c12'
  return '#e74c3c'
}

export default function Dashboard() {
  const [managers, setManagers] = useState([])
  const [calls, setCalls] = useState([])

  useEffect(() => {
    fetch('/api/managers').then(r => r.json()).then(setManagers)
    fetch('/api/calls').then(r => r.json()).then(setCalls)
  }, [])

  return (
    <>
      <h1>Дашборд</h1>

      <h2>Менеджеры</h2>
      <div className="cards">
        {managers.map(m => (
          <div className="card" key={m.id}>
            <div className="card-name">{m.name}</div>
            <div className="card-score" style={{ color: scoreTextColor(m.avg_score) }}>
              {m.calls_count > 0 ? m.avg_score.toFixed(1) : '—'}
            </div>
            <div className="card-meta">
              {m.calls_count} {m.calls_count === 1 ? 'звонок' : m.calls_count < 5 ? 'звонка' : 'звонков'}
            </div>
          </div>
        ))}
      </div>

      <h2>Последние звонки</h2>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Дата</th>
              <th>Менеджер</th>
              <th>Балл</th>
              <th>Резюме</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {calls.map(c => (
              <tr key={c.id}>
                <td>{new Date(c.created_at).toLocaleDateString('ru-RU')}</td>
                <td>{c.manager_name}</td>
                <td>
                  <span className={`score-badge ${scoreColor(c.total_score)}`}>
                    {c.total_score.toFixed(1)}
                  </span>
                </td>
                <td>{c.summary?.slice(0, 100)}...</td>
                <td><Link to={`/calls/${c.id}`}>Подробнее</Link></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  )
}
