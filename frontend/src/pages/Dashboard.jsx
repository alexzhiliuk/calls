import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { BarChart, Bar, XAxis, YAxis, Tooltip, Cell, ResponsiveContainer } from 'recharts'

function scoreColor(score) {
  if (score >= 75) return 'score-green'
  if (score >= 50) return 'score-yellow'
  return 'score-red'
}

function scoreHex(score) {
  if (score >= 75) return '#6BA368'
  if (score >= 50) return '#D4A843'
  return '#C86B5A'
}

function ScoreRing({ score, size = 72 }) {
  const stroke = 5
  const r = (size - stroke) / 2
  const circ = 2 * Math.PI * r
  const pct = Math.min(score / 100, 1)
  const color = scoreHex(score)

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
        fill={color} fontSize={size * 0.26} fontWeight="700"
        fontFamily="'Fraunces', Georgia, serif">
        {score.toFixed(0)}
      </text>
    </svg>
  )
}

const CustomTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null
  const d = payload[0].payload
  return (
    <div style={{
      background: '#FFF9F4', border: '1px solid #EDE4DA',
      borderRadius: 12, padding: '8px 14px', boxShadow: '0 4px 12px rgba(61,46,34,0.08)',
      fontSize: 13, fontFamily: "'Nunito', sans-serif"
    }}>
      <div style={{ fontWeight: 700, color: '#3D2E22' }}>{d.name}</div>
      <div style={{ color: scoreHex(d.score) }}>Балл: {d.score.toFixed(1)}</div>
    </div>
  )
}

export default function Dashboard() {
  const [managers, setManagers] = useState([])
  const [calls, setCalls] = useState([])

  useEffect(() => {
    fetch('/api/managers').then(r => r.json()).then(setManagers)
    fetch('/api/calls').then(r => r.json()).then(setCalls)
  }, [])

  const chartData = managers
    .filter(m => m.calls_count > 0)
    .map(m => ({ name: m.name, score: m.avg_score }))

  return (
    <>
      <h1>Дашборд</h1>

      <h2>Менеджеры</h2>
      <div className="cards">
        {managers.map((m, i) => (
          <div className="card" key={m.id} style={{ '--i': i }}>
            <div className="card-name">{m.name}</div>
            <div className="card-score">
              {m.calls_count > 0
                ? <ScoreRing score={m.avg_score} />
                : <span style={{ color: '#8C7A6B' }}>&mdash;</span>}
            </div>
            <div className="card-meta">
              {m.calls_count} {m.calls_count === 1 ? 'звонок' : m.calls_count < 5 ? 'звонка' : 'звонков'}
            </div>
          </div>
        ))}
      </div>

      {chartData.length > 0 && (
        <>
          <h2>Сравнение менеджеров</h2>
          <div className="chart-section">
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={chartData} margin={{ top: 8, right: 8, bottom: 8, left: 0 }}>
                <XAxis dataKey="name" tick={{ fill: '#8C7A6B', fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis domain={[0, 100]} tick={{ fill: '#8C7A6B', fontSize: 12 }} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(196,112,75,0.06)' }} />
                <Bar dataKey="score" radius={[8, 8, 0, 0]} barSize={40}>
                  {chartData.map((d, i) => (
                    <Cell key={i} fill={scoreHex(d.score)} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </>
      )}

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
