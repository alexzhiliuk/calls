import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'

function barColor(score) {
  if (score >= 7.5) return '#27ae60'
  if (score >= 5) return '#f39c12'
  return '#e74c3c'
}

function totalColor(score) {
  if (score >= 75) return '#27ae60'
  if (score >= 50) return '#f39c12'
  return '#e74c3c'
}

export default function CallDetail() {
  const { id } = useParams()
  const [call, setCall] = useState(null)

  useEffect(() => {
    fetch(`/api/calls/${id}`).then(r => r.json()).then(setCall)
  }, [id])

  if (!call) return <div className="loader">Загрузка...</div>

  return (
    <>
      <Link to="/" style={{ fontSize: 14, color: '#636e72', textDecoration: 'none', marginBottom: 16, display: 'inline-block' }}>
        &larr; Назад к дашборду
      </Link>

      <div className="detail-header">
        <div className="meta">
          {call.manager_name} &middot; {new Date(call.created_at).toLocaleDateString('ru-RU')}
        </div>
        <div className="total-score" style={{ color: totalColor(call.total_score) }}>
          {call.total_score.toFixed(1)}
        </div>
        <div className="summary">{call.summary}</div>
      </div>

      <h2>Оценки по критериям</h2>
      <div className="criteria-list">
        {call.scores.map(s => (
          <div className="criterion" key={s.key}>
            <div className="criterion-header">
              <span className="criterion-name">{s.name}</span>
              <span className="criterion-score" style={{ color: barColor(s.score) }}>
                {s.score}/10
              </span>
            </div>
            <div className="bar-bg">
              <div
                className="bar-fill"
                style={{ width: `${s.score * 10}%`, background: barColor(s.score) }}
              />
            </div>
            <div className="criterion-comment">{s.comment}</div>
          </div>
        ))}
      </div>

      <h2>Транскрипт</h2>
      <div className="transcript-block">
        <pre>{call.transcript}</pre>
      </div>
    </>
  )
}
