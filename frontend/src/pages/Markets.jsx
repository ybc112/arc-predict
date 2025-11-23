import { useState, useEffect } from 'react'
import { Clock, TrendingUp, Users, DollarSign, X } from 'lucide-react'
import { useContract } from '../hooks/useContract'
import { useWallet } from '../hooks/useWallet'
import toast from 'react-hot-toast'
import { ethers } from 'ethers'

export default function Markets() {
  const [markets, setMarkets] = useState([])
  const [selectedMarket, setSelectedMarket] = useState(null)
  const [betAmount, setBetAmount] = useState('')
  const [selectedOption, setSelectedOption] = useState(0)
  const { predictionMarket } = useContract()
  const { account } = useWallet()
  
  useEffect(() => {
    loadMarkets()
  }, [predictionMarket])
  
  const loadMarkets = async () => {
    if (!predictionMarket) return
    
    try {
      const marketCount = await predictionMarket.marketCount()
      const loadedMarkets = []
      
      for (let i = 0; i < marketCount; i++) {
        try {
          const market = await predictionMarket.getMarket(i)
          loadedMarkets.push({
            id: i,
            question: market.question,
            options: market.options,
            totalPool: ethers.formatEther(market.totalPool),
            endTime: new Date(Number(market.endTime) * 1000),
            status: ['Active', 'Closed', 'Resolved', 'Cancelled'][market.status],
            creator: market.creator
          })
        } catch (err) {
          console.error(`Failed to load market ${i}:`, err)
        }
      }
      
      setMarkets(loadedMarkets)
    } catch (error) {
      console.error('Failed to load markets:', error)
      if (error.code === 'NETWORK_ERROR') {
        toast.error('Network error, please refresh the page')
      }
    }
  }
  
  const placeBet = async () => {
    if (!account) {
      toast.error('Please connect your wallet first')
      return
    }
    
    if (!betAmount || parseFloat(betAmount) < 0.001) {
      toast.error('Minimum bet amount is 0.001 USDC')
      return
    }
    
    try {
      const loadingToast = toast.loading('Processing transaction...')
      
      const tx = await predictionMarket.placeBet(
        selectedMarket.id,
        selectedOption,
        { value: ethers.parseEther(betAmount) }
      )
      
      await tx.wait()
      toast.dismiss(loadingToast)
      toast.success('Bet placed successfully!')
      
      loadMarkets()
      setSelectedMarket(null)
      setBetAmount('')
    } catch (error) {
      console.error('Failed to place bet:', error)
      toast.error('Failed to place bet')
    }
  }
  
  const getTimeRemaining = (endTime) => {
    const now = new Date()
    const diff = endTime - now
    
    if (diff <= 0) return 'Ended'
    
    const days = Math.floor(diff / (1000 * 60 * 60 * 24))
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))
    
    if (days > 0) return `${days}d ${hours}h`
    return `${hours}h`
  }
  
  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-5xl font-bold mb-2">
            <span className="gradient-text">
              Prediction Markets
            </span>
          </h1>
          <p className="text-gray-400 text-lg">Explore and participate in active prediction markets</p>
        </div>
      </div>
      
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {markets.map((market) => (
          <div
            key={market.id}
            className="glass-card p-6 card-hover cursor-pointer group"
            onClick={() => setSelectedMarket(market)}
          >
            <div className="flex items-start justify-between mb-4">
              <div className={`px-3 py-1.5 rounded-full text-xs font-bold uppercase tracking-wide ${
                market.status === 'Active' ? 'bg-green-500/20 text-green-400 border border-green-500/30' :
                market.status === 'Resolved' ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30' :
                'bg-gray-500/20 text-gray-400 border border-gray-500/30'
              }`}>
                {market.status}
              </div>
              <div className="flex items-center space-x-1.5 text-gray-400">
                <Clock className="w-4 h-4" />
                <span className="text-sm font-medium">{getTimeRemaining(market.endTime)}</span>
              </div>
            </div>
            
            <h3 className="text-xl font-bold mb-4 line-clamp-2 text-white group-hover:text-blue-400 transition-colors">
              {market.question}
            </h3>
            
            <div className="space-y-2.5 mb-4">
              {market.options.map((option, index) => (
                <div key={index} className="flex items-center justify-between text-sm bg-white/5 rounded-lg p-2.5 border border-white/10">
                  <span className="text-gray-300 font-medium">{option}</span>
                  <span className="text-blue-400 font-bold">
                    {((Math.random() * 40 + 30).toFixed(1))}%
                  </span>
                </div>
              ))}
            </div>
            
            <div className="flex items-center justify-between pt-4 border-t border-white/10">
              <div className="flex items-center space-x-2 text-gray-400">
                <DollarSign className="w-5 h-5 text-green-400" />
                <span className="text-sm font-semibold">{market.totalPool} USDC</span>
              </div>
              <div className="flex items-center space-x-2 text-gray-400">
                <Users className="w-5 h-5 text-purple-400" />
                <span className="text-sm font-semibold">{Math.floor(Math.random() * 100 + 10)}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
      
      {markets.length === 0 && (
        <div className="glass-card p-16 text-center">
          <TrendingUp className="w-20 h-20 mx-auto mb-6 text-gray-500 animate-float" />
          <p className="text-2xl font-bold text-gray-400 mb-2">No Active Markets</p>
          <p className="text-gray-500 text-lg">Be the first to create a prediction market!</p>
        </div>
      )}
      
      {/* Bet Modal */}
      {selectedMarket && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-md flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
          <div className="glass-card p-8 max-w-lg w-full relative animate-in zoom-in duration-200">
            <button
              onClick={() => setSelectedMarket(null)}
              className="absolute top-4 right-4 p-2 hover:bg-white/10 rounded-lg transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
            
            <h2 className="text-2xl font-bold mb-6 pr-8 leading-tight">{selectedMarket.question}</h2>
            
            <div className="space-y-6 mb-8">
              <div>
                <label className="block text-sm font-semibold text-gray-300 mb-3 uppercase tracking-wide">Select Option</label>
                <div className="space-y-3">
                  {selectedMarket.options.map((option, index) => (
                    <button
                      key={index}
                      onClick={() => setSelectedOption(index)}
                      className={`w-full p-4 rounded-xl border-2 transition-all font-medium ${
                        selectedOption === index
                          ? 'border-blue-500 bg-blue-500/20 text-white shadow-lg shadow-blue-500/20'
                          : 'border-white/20 bg-white/5 hover:bg-white/10 text-gray-300'
                      }`}
                    >
                      {option}
                    </button>
                  ))}
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-semibold text-gray-300 mb-3 uppercase tracking-wide">Bet Amount (USDC)</label>
                <input
                  type="number"
                  value={betAmount}
                  onChange={(e) => setBetAmount(e.target.value)}
                  placeholder="0.001"
                  step="0.001"
                  min="0.001"
                  className="input-field w-full text-lg"
                />
                <p className="text-xs text-gray-500 mt-2">Minimum: 0.001 USDC</p>
              </div>
            </div>
            
            <div className="flex space-x-4">
              <button
                onClick={() => setSelectedMarket(null)}
                className="btn-secondary flex-1"
              >
                Cancel
              </button>
              <button
                onClick={placeBet}
                disabled={!betAmount || parseFloat(betAmount) < 0.001}
                className="btn-primary flex-1 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Place Bet
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
