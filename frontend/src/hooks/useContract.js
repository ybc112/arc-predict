import { create } from 'zustand'
import { ethers } from 'ethers'
import { useWallet } from './useWallet'
import { PREDICTION_MARKET_ABI, BRIDGE_ABI } from '../config/abi'
import { CONTRACTS } from '../config/contracts'

const PREDICTION_MARKET_ADDRESS = CONTRACTS.PREDICTION_MARKET
const BRIDGE_ADDRESS = CONTRACTS.BRIDGE

export const useContract = create((set, get) => ({
  predictionMarket: null,
  bridge: null,
  
  initContracts: (signer) => {
    if (!signer) return
    
    const predictionMarket = new ethers.Contract(
      PREDICTION_MARKET_ADDRESS,
      PREDICTION_MARKET_ABI,
      signer
    )
    
    const bridge = new ethers.Contract(
      BRIDGE_ADDRESS,
      BRIDGE_ABI,
      signer
    )
    
    set({ predictionMarket, bridge })
  }
}))

// 自动初始化合约
if (typeof window !== 'undefined') {
  useWallet.subscribe((state) => {
    if (state.signer) {
      useContract.getState().initContracts(state.signer)
    } else {
      useContract.setState({ predictionMarket: null, bridge: null })
    }
  })
  
  // 监听网络切换
  if (window.ethereum) {
    window.ethereum.on('chainChanged', () => {
      window.location.reload()
    })
    
    window.ethereum.on('accountsChanged', (accounts) => {
      if (accounts.length === 0) {
        useWallet.getState().disconnectWallet()
      } else {
        window.location.reload()
      }
    })
  }
}
