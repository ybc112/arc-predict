import { useState, useEffect } from 'react'
import { Clock, TrendingUp, Users, DollarSign, X, Filter, Search } from 'lucide-react'
import { useContract } from '../hooks/useContract'
import { useWallet } from '../hooks/useWallet'
import toast from 'react-hot-toast'
import { ethers } from 'ethers'
import { MARKET_CATEGORIES, getCategoryById } from '../config/marketCategories'

export default function MarketsEnhanced() {
  const [markets, setMarkets] = useState([])
  const [filteredMarkets, setFilteredMarkets] = useState([])
  const [selectedMarket, setSelectedMarket] = useState(null)
  const [betAmount, setBetAmount] = useState('')
  const [selectedOption, setSelectedOption] = useState(0)
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [sortBy, setSortBy] = useState('newest') // newest, popular, ending
  
  const { predictionMarket } = useContract()
  const { account } = useWallet()
  
  useEffect(() => {
    loadMarkets()
  }, [predictionMarket])
  
  useEffect(() => {
    filterAndSortMarkets()
  }, [markets, selectedCategory, searchQuery, sortBy])
  
  const loadMarkets = async () => {
    if (!predictionMarket) return
    
    try {
      const marketCount = await predictionMarket.marketCount()
      const loadedMarkets = []
      
      for (let i = 0; i < marketCount; i++) {
        try {
          const market = await predictionMarket.getMarket(i)
          
          // Simulate category assignment (in real app, this would come from contract or metadata)
          const categories = ['crypto', 'sports', 'politics', 'entertainment', 'technology', 'finance']
          const randomCategory = categories[i % categories.length]
          
          loadedMarkets.push({
            id: i,
            question: market.question,
            options: market.options,
            totalPool: ethers.formatEther(market.totalPool),
            endTime: new Date(Number(market.endTime) * 1000),
            status: ['Active', 'Closed', 'Resolved', 'Cancelled'][market.status],
            creator: market.creator,
            category: randomCategory,
            participants: Math.floor(Math.random() * 100 + 10),
            volume: parseFloat(ethers.formatEther(market.totalPool))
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
  
  const filterAndSortMarkets = () => {
    let filtered = [...markets]
    
    // Filter by category
    if (selectedCategory !== 'all') {
      filtered = filtered.filter(m => m.category === selectedCategory)
    }
    
    // Filter by search query
    if (searchQuery.trim()) {
      filtered = filtered.filter(m => 
        m.question.toLowerCase().includes(searchQuery.toLowerCase())
      )
    }
    
    // Sort
    switch (sortBy) {
      case 'newest':
        filtered.sort((a, b) => b.id - a.id)
        break
      case 'popular':
        filtered.sort((a, b) => b.participants - a.participants)
        break
      case 'ending':
        filtered.sort((a, b) => a.endTime - b.endTime)
        break
      case 'volume':
        filtered.sort((a, b) => b.volume - a.volume)
        break
      default:
        break
    }
    
    setFilteredMarkets(filtered)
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
      toast.success('Bet placed successfully! 🎉')
      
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
  
  const categoryStats = MARKET_CATEGORIES.map(cat => ({
    ...cat,
    count: markets.filter(m => m.category === cat.id).length
  }))
  
  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
        <div>
          <h1 className="text-5xl font-bold mb-2">
            <span className="gradient-text">
              Prediction Markets
            </span>
          </h1>
          <p className="text-gray-400 text-lg">
            {filteredMarkets.length} markets available
          </p>
        </div>
        
        {/* Search & Sort */}
        <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto">
          <div className="relative flex-1 lg:w-64">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search markets..."
              className="input-field w-full pl-10"
            />
          </div>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="input-field w-full sm:w-auto"
          >
            <option value="newest">Newest First</option>
            <option value="popular">Most Popular</option>
            <option value="ending">Ending Soon</option>
            <option value="volume">Highest Volume</option>
          </select>
        </div>
      </div>
      
      {/* Category Filter */}
      <div className="glass-card p-6">
        <div className="flex items-center space-x-3 mb-4">
          <Filter className="w-5 h-5 text-gray-400" />
          <h3 className="font-bold text-lg">Filter by Category</h3>
        </div>
        <div className="flex flex-wrap gap-3">
          <button
            onClick={() => setSelectedCategory('all')}
            className={`px-4 py-2 rounded-xl font-medium transition-all ${
              selectedCategory === 'all'
                ? 'bg-gradient-to-r from-blue-500 to-purple-500 text-white shadow-lg'
                : 'bg-white/5 text-gray-300 hover:bg-white/10 border border-white/20'
            }`}
          >
            All ({markets.length})
          </button>
          {categoryStats.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-4 py-2 rounded-xl font-medium transition-all flex items-center space-x-2 ${
                selectedCategory === cat.id
                  ? 'bg-gradient-to-r from-blue-500 to-purple-500 text-white shadow-lg'
                  : 'bg-white/5 text-gray-300 hover:bg-white/10 border border-white/20'
              }`}
            >
              <span>{cat.icon}</span>
              <span>{cat.name}</span>
              <span className="text-xs opacity-70">({cat.count})</span>
            </button>
          ))}
        </div>
      </div>
      
      {/* Markets Grid */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredMarkets.map((market) => {
          const category = getCategoryById(market.category)
          return (
            <div
              key={market.id}
              className="glass-card p-6 card-hover cursor-pointer group"
              onClick={() => setSelectedMarket(market)}
            >
              {/* Header */}
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center space-x-2">
                  <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${category.color} flex items-center justify-center text-xl shadow-lg`}>
                    {category.icon}
                  </div>
                  <div>
                    <div className="text-xs text-gray-400 uppercase tracking-wide">{category.name}</div>
                    <div className={`px-2 py-0.5 rounded-full text-xs font-bold uppercase tracking-wide ${
                      market.status === 'Active' ? 'bg-green-500/20 text-green-400' :
                      market.status === 'Resolved' ? 'bg-blue-500/20 text-blue-400' :
                      'bg-gray-500/20 text-gray-400'
                    }`}>
                      {market.status}
                    </div>
                  </div>
                </div>
                <div className="flex items-center space-x-1.5 text-gray-400">
                  <Clock className="w-4 h-4" />
                  <span className="text-sm font-medium">{getTimeRemaining(market.endTime)}</span>
                </div>
              </div>
              
              {/* Question */}
              <h3 className="text-xl font-bold mb-4 line-clamp-2 text-white group-hover:text-blue-400 transition-colors min-h-[3.5rem]">
                {market.question}
              </h3>
              
              {/* Options */}
              <div className="space-y-2.5 mb-4">
                {market.options.slice(0, 3).map((option, index) => (
                  <div key={index} className="flex items-center justify-between text-sm bg-white/5 rounded-lg p-2.5 border border-white/10">
                    <span className="text-gray-300 font-medium truncate">{option}</span>
                    <span className="text-blue-400 font-bold ml-2">
                      {((Math.random() * 40 + 30).toFixed(1))}%
                    </span>
                  </div>
                ))}
                {market.options.length > 3 && (
                  <div className="text-xs text-gray-500 text-center">
                    +{market.options.length - 3} more options
                  </div>
                )}
              </div>
              
              {/* Stats */}
              <div className="flex items-center justify-between pt-4 border-t border-white/10">
                <div className="flex items-center space-x-2 text-gray-400">
                  <DollarSign className="w-5 h-5 text-green-400" />
                  <div>
                    <div className="text-xs text-gray-500">Volume</div>
                    <div className="text-sm font-bold text-white">{market.totalPool} USDC</div>
                  </div>
                </div>
                <div className="flex items-center space-x-2 text-gray-400">
                  <Users className="w-5 h-5 text-purple-400" />
                  <div>
                    <div className="text-xs text-gray-500">Traders</div>
                    <div className="text-sm font-bold text-white">{market.participants}</div>
                  </div>
                </div>
              </div>
            </div>
          )
        })}
      </div>
      
      {/* Empty State */}
      {filteredMarkets.length === 0 && (
        <div className="glass-card p-16 text-center">
          <TrendingUp className="w-20 h-20 mx-auto mb-6 text-gray-500 animate-float" />
          <p className="text-2xl font-bold text-gray-400 mb-2">
            {searchQuery ? 'No markets found' : 'No markets in this category'}
          </p>
          <p className="text-gray-500 text-lg">
            {searchQuery ? 'Try a different search term' : 'Be the first to create a prediction market!'}
          </p>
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
            
            {/* Category Badge */}
            <div className="flex items-center space-x-3 mb-4">
              <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${getCategoryById(selectedMarket.category).color} flex items-center justify-center text-2xl shadow-lg`}>
                {getCategoryById(selectedMarket.category).icon}
              </div>
              <div>
                <div className="text-xs text-gray-400 uppercase tracking-wide">
                  {getCategoryById(selectedMarket.category).name}
                </div>
                <div className="font-bold text-lg">{selectedMarket.status}</div>
              </div>
            </div>
            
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
                      <div className="flex items-center justify-between">
                        <span>{option}</span>
                        <span className="text-sm text-blue-400 font-bold">
                          {((Math.random() * 40 + 30).toFixed(1))}%
                        </span>
                      </div>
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
