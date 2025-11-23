import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import Navbar from './components/Navbar'
import Home from './pages/Home'
import MarketsEnhanced from './pages/MarketsEnhanced'
import Bridge from './pages/Bridge'
import CreateMarketEnhanced from './pages/CreateMarketEnhanced'

function App() {
  return (
    <Router future={{ v7_relativeSplatPath: true, v7_startTransition: true }}>
      <div className="min-h-screen">
        <Navbar />
        <main className="container mx-auto px-4 py-8">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/markets" element={<MarketsEnhanced />} />
            <Route path="/bridge" element={<Bridge />} />
            <Route path="/create" element={<CreateMarketEnhanced />} />
          </Routes>
        </main>
        <Toaster 
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: '#1e293b',
              color: '#fff',
              border: '1px solid rgba(255,255,255,0.1)',
            },
          }}
        />
      </div>
    </Router>
  )
}

export default App
