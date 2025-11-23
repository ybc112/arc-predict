import { create } from 'zustand'
import { ethers } from 'ethers'
import toast from 'react-hot-toast'

const ARC_TESTNET = {
  chainId: '0x4CEF52', // 5042002 in hex
  chainName: 'Arc Testnet',
  nativeCurrency: {
    name: 'USDC',
    symbol: 'USDC',
    decimals: 18
  },
  rpcUrls: ['https://rpc.testnet.arc.network'],
  blockExplorerUrls: ['https://testnet.arcscan.app']
}

export const useWallet = create((set, get) => ({
  account: null,
  balance: '0.00',
  provider: null,
  signer: null,
  
  connectWallet: async () => {
    try {
      if (!window.ethereum) {
        toast.error('请安装 MetaMask!')
        return
      }
      
      // 先请求账户
      const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' })
      
      // 检查当前网络
      const chainId = await window.ethereum.request({ method: 'eth_chainId' })
      
      // 如果不是 Arc 测试网，尝试切换
      if (chainId.toLowerCase() !== ARC_TESTNET.chainId.toLowerCase()) {
        try {
          await window.ethereum.request({
            method: 'wallet_switchEthereumChain',
            params: [{ chainId: ARC_TESTNET.chainId }],
          })
        } catch (switchError) {
          // 如果网络不存在，添加网络
          if (switchError.code === 4902) {
            try {
              await window.ethereum.request({
                method: 'wallet_addEthereumChain',
                params: [ARC_TESTNET],
              })
            } catch (addError) {
              console.error('添加网络失败:', addError)
              throw addError
            }
          } else {
            throw switchError
          }
        }
      }
      
      // 网络切换后，重新创建 provider 和 signer
      const provider = new ethers.BrowserProvider(window.ethereum)
      const signer = await provider.getSigner()
      const balance = await provider.getBalance(accounts[0])
      
      set({
        account: accounts[0],
        balance: parseFloat(ethers.formatEther(balance)).toFixed(2),
        provider,
        signer
      })
      
      toast.success('钱包连接成功!')
    } catch (error) {
      console.error('连接钱包失败:', error)
      toast.error('连接钱包失败')
    }
  },
  
  disconnectWallet: () => {
    set({
      account: null,
      balance: '0.00',
      provider: null,
      signer: null
    })
    toast.success('钱包已断开')
  },
  
  updateBalance: async () => {
    const { account, provider } = get()
    if (account && provider) {
      const balance = await provider.getBalance(account)
      set({ balance: parseFloat(ethers.formatEther(balance)).toFixed(2) })
    }
  }
}))
