import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, ResponsiveContainer } from 'recharts'

function barColor(score) {
  if (score >= 7.5) return '#6BA368'
  if (score >= 5) return '#D4A843'
  return '#C86B5A'
}

function totalColor(score) {
  if (score >= 75) return '#6BA368'
  if (score >= 50) return '#D4A843'
  return '#C86B5A'
}

function ScoreRing({ score, size = 140 }) {
  const stroke = 7
  const r = (size - stroke) / 2
  const circ = 2 * Math.PI * r
  const pct = Math.min(score / 100, 1)
  const color = totalColor(score)

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <circle cx={size / 2} cy={size / 2} r={r}
        fill="none" stroke="#EDE4DA" strokeWidth={stroke} />
      <circle cx={size / 2} cy={size / 2} r={r}
        fill="none" stroke={color} strokeWidth={stroke}
        strokeDasharray={circ} strokeDashoffset={circ * (1 - pct)}
        strokeLinecap="round"
        transform={`rotate(-90 ${size / 2} ${size / 2})`}
        style={{ transition: 'stroke-dashoffset 0.8s cubic-bezier(0.4,0,0.2,1)' }} />
      <text x="50%" y="50%" textAnchor="middle" dominantBaseline="central"
        fill={color} fontSize={size * 0.24} fontWeight="700"
        fontFamily="'Fraunces', Georgia, serif">
        {score.toFixed(1)}
      </text>
    </svg>
  )
}

export default function CallDetail() {
  const { id } = useParams()
  const [call, setCall] = useState(null)

  useEffect(() => {
    fetch(`/api/calls/${id}`).then(r => r.json()).then(setCall)
  }, [id])

  if (!call) return (
    <div className="loader">
      <div className="loader-pulse" />
      Загрузка...
    </div>
  )

  const radarData = call.scores.map(s => ({
    criterion: s.name.length > 14 ? s.name.slice(0, 14) + '...' : s.name,
    score: s.score,
    fullMark: 10,
  }))

  return (
    <>
      <Link to="/" className="back-link">
        &larr; Назад к дашборду
      </Link>

      <div className="detail-header">
        <div className="score-ring-wrap">
          <ScoreRing score={call.total_score} />
        </div>
        <div className="detail-info">
          <div className="meta">
            {call.manager_name} &middot; {new Date(call.created_at).toLocaleDateString('ru-RU')}
          </div>
          <div className="summary">{call.summary}</div>
        </div>
      </div>

      {radarData.length > 0 && (
        <>
          <h2>Профиль качества</h2>
          <div className="radar-section">
            <ResponsiveContainer width="100%" height={320}>
              <RadarChart data={radarData} cx="50%" cy="50%" outerRadius="75%">
                <PolarGrid stroke="#EDE4DA" />
                <PolarAngleAxis dataKey="criterion" tick={{ fill: '#8C7A6B', fontSize: 11 }} />
                <PolarRadiusAxis domain={[0, 10]} tick={{ fill: '#8C7A6B', fontSize: 10 }} axisLine={false} />
                <Radar dataKey="score" stroke="#A85A38" fill="#C4704B" fillOpacity={0.25} strokeWidth={2} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </>
      )}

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
                style={{
                  width: `${s.score * 10}%`,
                  background: `linear-gradient(90deg, ${barColor(s.score)}cc, ${barColor(s.score)})`,
                }}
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
