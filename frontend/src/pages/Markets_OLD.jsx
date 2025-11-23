import { useState, useEffect } from 'react'
import { Clock, TrendingUp, Users, DollarSign } from 'lucide-react'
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
          console.error(`加载市场 ${i} 失败:`, err)
        }
      }
      
      setMarkets(loadedMarkets)
    } catch (error) {
      console.error('加载市场失败:', error)
      if (error.code === 'NETWORK_ERROR') {
        toast.error('网络错误，请刷新页面')
      }
    }
  }
  
  const placeBet = async () => {
    if (!account) {
      toast.error('请先连接钱包')
      return
    }
    
    if (!betAmount || parseFloat(betAmount) < 0.001) {
      toast.error('最小下注金额为 0.001 USDC')
      return
    }
    
    try {
      const tx = await predictionMarket.placeBet(
        selectedMarket.id,
        selectedOption,
        { value: ethers.parseEther(betAmount) }
      )
      
      toast.loading('交易处理中...')
      await tx.wait()
      toast.success('下注成功!')
      
      loadMarkets()
      setSelectedMarket(null)
      setBetAmount('')
    } catch (error) {
      console.error('下注失败:', error)
      toast.error('下注失败')
    }
  }
  
  const getTimeRemaining = (endTime) => {
    const now = new Date()
    const diff = endTime - now
    
    if (diff <= 0) return '已结束'
    
    const days = Math.floor(diff / (1000 * 60 * 60 * 24))
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))
    
    if (days > 0) return `${days}天 ${hours}小时`
    return `${hours}小时`
  }
  
  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-4xl font-bold">
          <span className="bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
            预测市场
          </span>
        </h1>
      </div>
      
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {markets.map((market) => (
          <div
            key={market.id}
            className="glass-card p-6 hover:bg-white/15 transition-all duration-300 cursor-pointer"
            onClick={() => setSelectedMarket(market)}
          >
            <div className="flex items-start justify-between mb-4">
              <div className={`px-3 py-1 rounded-full text-xs font-semibold ${
                market.status === 'Active' ? 'bg-green-500/20 text-green-400' :
                market.status === 'Resolved' ? 'bg-blue-500/20 text-blue-400' :
                'bg-gray-500/20 text-gray-400'
              }`}>
                {market.status}
              </div>
              <div className="flex items-center space-x-1 text-gray-400">
                <Clock className="w-4 h-4" />
                <span className="text-xs">{getTimeRemaining(market.endTime)}</span>
              </div>
            </div>
            
            <h3 className="text-lg font-semibold mb-4 line-clamp-2">
              {market.question}
            </h3>
            
            <div className="space-y-2 mb-4">
              {market.options.map((option, index) => (
                <div key={index} className="flex items-center justify-between text-sm">
                  <span className="text-gray-300">{option}</span>
                  <span className="text-blue-400 font-semibold">
                    {((Math.random() * 40 + 30).toFixed(1))}%
                  </span>
                </div>
              ))}
            </div>
            
            <div className="flex items-center justify-between pt-4 border-t border-white/10">
              <div className="flex items-center space-x-1 text-gray-400">
                <DollarSign className="w-4 h-4" />
                <span className="text-sm">{market.totalPool} USDC</span>
              </div>
              <div className="flex items-center space-x-1 text-gray-400">
                <Users className="w-4 h-4" />
                <span className="text-sm">{Math.floor(Math.random() * 100 + 10)}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
      
      {markets.length === 0 && (
        <div className="glass-card p-12 text-center">
          <TrendingUp className="w-16 h-16 mx-auto mb-4 text-gray-400" />
          <p className="text-xl text-gray-400">暂无活跃市场</p>
          <p className="text-gray-500 mt-2">创建第一个预测市场吧！</p>
        </div>
      )}
      
      {/* Bet Modal */}
      {selectedMarket && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="glass-card p-8 max-w-md w-full">
            <h2 className="text-2xl font-bold mb-4">{selectedMarket.question}</h2>
            
            <div className="space-y-4 mb-6">
              <div>
                <label className="block text-sm text-gray-300 mb-2">选择选项</label>
                <div className="space-y-2">
                  {selectedMarket.options.map((option, index) => (
                    <button
                      key={index}
                      onClick={() => setSelectedOption(index)}
                      className={`w-full p-3 rounded-xl border transition-all ${
                        selectedOption === index
                          ? 'border-blue-500 bg-blue-500/20'
                          : 'border-white/20 bg-white/5 hover:bg-white/10'
                      }`}
                    >
                      {option}
                    </button>
                  ))}
                </div>
              </div>
              
              <div>
                <label className="block text-sm text-gray-300 mb-2">下注金额 (USDC)</label>
                <input
                  type="number"
                  value={betAmount}
                  onChange={(e) => setBetAmount(e.target.value)}
                  placeholder="0.001"
                  step="0.001"
                  min="0.001"
                  className="input-field w-full"
                />
              </div>
            </div>
            
            <div className="flex space-x-3">
              <button
                onClick={() => setSelectedMarket(null)}
                className="btn-secondary flex-1"
              >
                取消
              </button>
              <button
                onClick={placeBet}
                className="btn-primary flex-1"
              >
                确认下注
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
