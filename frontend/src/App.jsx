import { BrowserRouter, Routes, Route, Link, useLocation } from 'react-router-dom'
import Dashboard from './pages/Dashboard'
import NewCall from './pages/NewCall'
import CallDetail from './pages/CallDetail'
import './App.css'

function NavLinks() {
  const { pathname } = useLocation()
  return (
    <nav>
      <Link to="/" className={`nav-link${pathname === '/' ? ' active' : ''}`}>Дашборд</Link>
      <Link to="/new" className={`nav-link${pathname === '/new' ? ' active' : ''}`}>Добавить звонок</Link>
    </nav>
  )
}

function App() {
  return (
    <BrowserRouter>
      <header className="header">
        <Link to="/" className="logo">Планета ТОП</Link>
        <NavLinks />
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
