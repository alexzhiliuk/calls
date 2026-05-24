import { BrowserRouter, Routes, Route, Link } from 'react-router-dom'
import Dashboard from './pages/Dashboard'
import NewCall from './pages/NewCall'
import CallDetail from './pages/CallDetail'
import './App.css'

function App() {
  return (
    <BrowserRouter>
      <header className="header">
        <Link to="/" className="logo">Планета ТОП</Link>
        <nav>
          <Link to="/" className="nav-link">Дашборд</Link>
          <Link to="/new" className="nav-link">Добавить звонок</Link>
        </nav>
      </header>
      <main className="main">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/new" element={<NewCall />} />
          <Route path="/calls/:id" element={<CallDetail />} />
        </Routes>
      </main>
    </BrowserRouter>
  )
}

export default App
