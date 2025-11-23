import { useState, useEffect } from 'react'
import { ArrowLeftRight, ArrowDown } from 'lucide-react'
import { useContract } from '../hooks/useContract'
import { useWallet } from '../hooks/useWallet'
import toast from 'react-hot-toast'
import { ethers } from 'ethers'

const SUPPORTED_CHAINS = [
  { id: 1, name: 'Ethereum', symbol: 'ETH' },
  { id: 56, name: 'BSC', symbol: 'BNB' },
  { id: 137, name: 'Polygon', symbol: 'MATIC' },
  { id: 42161, name: 'Arbitrum', symbol: 'ARB' },
  { id: 5042002, name: 'Arc Testnet', symbol: 'USDC' }
]

export default function Bridge() {
  const [amount, setAmount] = useState('')
  const [recipient, setRecipient] = useState('')
  const [sourceChain, setSourceChain] = useState(5042002)
  const [targetChain, setTargetChain] = useState(1)
  const [minAmount, setMinAmount] = useState(null)
  const [maxAmount, setMaxAmount] = useState(null)
  const [feeBps, setFeeBps] = useState(null)
  const [targetSupported, setTargetSupported] = useState(true)
  const [paused, setPaused] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const { bridge } = useContract()
  const { account } = useWallet()
  
  useEffect(() => {
    const loadParams = async () => {
      if (!bridge) return
      try {
        const [min, max, bps, p] = await Promise.all([
          bridge.minTransferAmount(),
          bridge.maxTransferAmount(),
          bridge.bridgeFee(),
          bridge.paused()
        ])
        setMinAmount(ethers.formatEther(min))
        setMaxAmount(ethers.formatEther(max))
        setFeeBps(Number(bps))
        setPaused(Boolean(p))
      } catch (e) {
        console.error('加载桥参数失败:', e)
      }
    }
    loadParams()
  }, [bridge])

  useEffect(() => {
    const checkSupport = async () => {
      if (!bridge) return
      try {
        const supported = await bridge.isChainSupported(targetChain)
        setTargetSupported(Boolean(supported))
      } catch (e) {
        console.error('检查链支持失败:', e)
      }
    }
    checkSupport()
  }, [bridge, targetChain])

  const initiateTransfer = async () => {
    if (isSubmitting) return
    if (!account) {
      toast.error('Please connect your wallet first')
      return
    }
    
    if (!amount) {
      toast.error('Please enter transfer amount')
      return
    }
    
    const amt = parseFloat(amount)
    const min = minAmount ? parseFloat(minAmount) : 0.01
    const max = maxAmount ? parseFloat(maxAmount) : 100
    
    if (amt < min) {
      toast.error(`Minimum transfer amount is ${min} USDC`)
      return
    }
    if (amt > max) {
      toast.error(`Maximum transfer amount is ${max} USDC`)
      return
    }
    
    if (!recipient || !ethers.isAddress(recipient)) {
      toast.error('Please enter a valid recipient address')
      return
    }
    
    if (!targetSupported) {
      toast.error('Target chain is not enabled in bridge contract')
      return
    }
    
    if (paused) {
      toast.error('Bridge contract is paused, cannot initiate transfer')
      return
    }
    
    try {
      setIsSubmitting(true)
      const loadingToast = toast.loading('Processing transaction...')
      
      const tx = await bridge.initiateTransfer(
        recipient,
        targetChain,
        { value: ethers.parseEther(amount), gasLimit: 300000n }
      )
      
      await tx.wait()
      toast.dismiss(loadingToast)
      toast.success('Cross-chain transfer initiated!')
      
      setAmount('')
      setRecipient('')
    } catch (error) {
      console.error('转账失败:', error)
      toast.dismiss()
      
      if (error.code === 'CALL_EXCEPTION') {
        toast.error('Contract call failed, please verify target chain support, amount limits, and contract status')
      } else if (error.code === 'INSUFFICIENT_FUNDS') {
        toast.error('Insufficient balance')
      } else if (error.code === 'ACTION_REJECTED') {
        toast.error('Transaction rejected by user')
      } else {
        toast.error('Transfer failed: ' + (error.reason || error.message))
      }
    } finally {
      setIsSubmitting(false)
    }
  }
  
  const swapChains = () => {
    const temp = sourceChain
    setSourceChain(targetChain)
    setTargetChain(temp)
  }
  
  const feeRate = feeBps != null ? feeBps / 10000 : 0.005
  const fee = amount ? (parseFloat(amount) * feeRate).toFixed(4) : '0.0000'
  const receiveAmount = amount ? (parseFloat(amount) - parseFloat(fee)).toFixed(4) : '0.0000'
  const minLabel = minAmount ? `${minAmount} USDC` : '0.01 USDC'
  const maxLabel = maxAmount ? `${maxAmount} USDC` : '100 USDC'
  
  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <div className="text-center">
        <h1 className="text-5xl font-bold mb-4">
          <span className="gradient-text">
            Cross-Chain Bridge
          </span>
        </h1>
        <p className="text-gray-400 text-lg">
          Securely transfer assets between different blockchains
        </p>
      </div>
      
      <div className="glass-card p-10 space-y-8">
        {/* Source Chain */}
        <div>
          <label className="block text-sm font-semibold text-gray-300 mb-3 uppercase tracking-wide">Source Chain</label>
          <select
            value={sourceChain}
            onChange={(e) => setSourceChain(Number(e.target.value))}
            className="input-field w-full"
          >
            {SUPPORTED_CHAINS.map((chain) => (
              <option key={chain.id} value={chain.id} className="bg-slate-800">
                {chain.name} ({chain.symbol})
              </option>
            ))}
          </select>
        </div>
        
        {/* Swap Button */}
        <div className="flex justify-center">
          <button
            onClick={swapChains}
            className="w-12 h-12 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center transition-all hover:rotate-180 duration-300"
          >
            <ArrowDown className="w-6 h-6" />
          </button>
        </div>
        
        {/* Target Chain */}
        <div>
          <label className="block text-sm font-semibold text-gray-300 mb-3 uppercase tracking-wide">Target Chain</label>
          <select
            value={targetChain}
            onChange={(e) => setTargetChain(Number(e.target.value))}
            className="input-field w-full"
          >
            {SUPPORTED_CHAINS.filter(c => c.id !== sourceChain).map((chain) => (
              <option key={chain.id} value={chain.id} className="bg-slate-800">
                {chain.name} ({chain.symbol})
              </option>
            ))}
          </select>
        </div>
        
        {/* Amount */}
        <div>
          <label className="block text-sm font-semibold text-gray-300 mb-3 uppercase tracking-wide">Transfer Amount (USDC)</label>
          <input
            type="number"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="0.01"
            step="0.01"
            min="0.01"
            max="100"
            className="input-field w-full"
          />
          <div className="flex justify-between text-xs text-gray-400 mt-2">
            <span>Min: {minLabel}</span>
            <span>Max: {maxLabel}</span>
          </div>
        </div>
        
        {/* Recipient */}
        <div>
          <label className="block text-sm font-semibold text-gray-300 mb-3 uppercase tracking-wide">Recipient Address</label>
          <input
            type="text"
            value={recipient}
            onChange={(e) => setRecipient(e.target.value)}
            placeholder="0x..."
            className="input-field w-full font-mono text-sm"
          />
        </div>
        
        {/* Summary */}
        {amount && (
          <div className="bg-gradient-to-r from-blue-500/10 to-purple-500/10 rounded-2xl p-6 space-y-3 border border-white/10">
            <div className="flex justify-between text-sm">
              <span className="text-gray-400 font-medium">Transfer Amount</span>
              <span className="font-bold text-white">{amount} USDC</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-400 font-medium">Fee ({(feeRate * 100).toFixed(2)}%)</span>
              <span className="font-bold text-white">{fee} USDC</span>
            </div>
            <div className="border-t border-white/10 pt-3 flex justify-between">
              <span className="text-gray-300 font-semibold">You Will Receive</span>
              <span className="font-bold text-2xl gradient-text">{receiveAmount} USDC</span>
            </div>
          </div>
        )}
        
        {/* Submit Button */}
        <button
          onClick={initiateTransfer}
          disabled={isSubmitting || !amount || !recipient || minAmount == null || maxAmount == null || feeBps == null || !targetSupported || paused}
          className="btn-primary w-full flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <ArrowLeftRight className="w-5 h-5" />
          <span className="font-bold">{isSubmitting ? 'Processing...' : 'Initiate Transfer'}</span>
        </button>
      </div>
      
      {/* Info Cards */}
      <div className="grid md:grid-cols-3 gap-6">
        <div className="glass-card p-6 text-center card-hover">
          <div className="text-3xl font-bold gradient-text">{(feeRate * 100).toFixed(2)}%</div>
          <div className="text-sm text-gray-400 mt-2 uppercase tracking-wide">Bridge Fee</div>
        </div>
        <div className="glass-card p-6 text-center card-hover">
          <div className="text-3xl font-bold gradient-text">~5 min</div>
          <div className="text-sm text-gray-400 mt-2 uppercase tracking-wide">Est. Time</div>
        </div>
        <div className="glass-card p-6 text-center card-hover">
          <div className="text-3xl font-bold gradient-text">5 Chains</div>
          <div className="text-sm text-gray-400 mt-2 uppercase tracking-wide">Supported</div>
        </div>
      </div>
    </div>
  )
}
