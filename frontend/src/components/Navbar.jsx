import { Link, useLocation } from 'react-router-dom'
import { Wallet, TrendingUp, ArrowLeftRight, PlusCircle } from 'lucide-react'
import { useWallet } from '../hooks/useWallet'

export default function Navbar() {
  const location = useLocation()
  const { account, balance, connectWallet, disconnectWallet } = useWallet()
  
  const isActive = (path) => location.pathname === path
  
  const navItems = [
    { path: '/', label: 'Home', icon: TrendingUp },
    { path: '/markets', label: 'Markets', icon: TrendingUp },
    { path: '/bridge', label: 'Bridge', icon: ArrowLeftRight },
    { path: '/create', label: 'Create', icon: PlusCircle },
  ]
  
  return (
    <nav className="glass-card mx-4 mt-4 p-4 sticky top-4 z-50">
      <div className="container mx-auto flex items-center justify-between">
        <Link to="/" className="flex items-center space-x-3 group">
          <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg group-hover:shadow-purple-500/50 transition-all duration-300 group-hover:scale-110">
            <TrendingUp className="w-7 h-7" />
          </div>
          <span className="text-2xl font-bold gradient-text">
            Arc Predict
          </span>
        </Link>
        
        <div className="hidden md:flex items-center space-x-2">
          {navItems.map(({ path, label, icon: Icon }) => (
            <Link
              key={path}
              to={path}
              className={`flex items-center space-x-2 px-5 py-2.5 rounded-xl transition-all duration-300 font-medium ${
                isActive(path)
                  ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg'
                  : 'text-gray-300 hover:bg-white/10 hover:text-white'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{label}</span>
            </Link>
          ))}
        </div>
        
        <div className="flex items-center space-x-4">
          {account ? (
            <div className="flex items-center space-x-3">
              <div className="hidden sm:block text-right px-4 py-2 bg-white/5 rounded-xl border border-white/10">
                <div className="text-xs text-gray-400 uppercase tracking-wide">Balance</div>
                <div className="font-bold text-lg bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">{balance} USDC</div>
              </div>
              <button
                onClick={disconnectWallet}
                className="btn-secondary flex items-center space-x-2"
              >
                <Wallet className="w-4 h-4" />
                <span className="hidden sm:inline font-mono">
                  {account.slice(0, 6)}...{account.slice(-4)}
                </span>
              </button>
            </div>
          ) : (
            <button
              onClick={connectWallet}
              className="btn-primary flex items-center space-x-2"
            >
              <Wallet className="w-5 h-5" />
              <span>Connect Wallet</span>
            </button>
          )}
        </div>
      </div>
    </nav>
  )
}
