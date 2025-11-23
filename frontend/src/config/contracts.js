// 合约地址配置
export const CONTRACTS = {
  PREDICTION_MARKET: '0xE46b0bFdE7A5D5941cBE95e03E8a6e9910afedBf',
  BRIDGE: '0x46d868c46865898FA2553D4e9702E85F062EB9C7'
}

// 网络配置
export const NETWORKS = {
  ARC_TESTNET: {
    chainId: 5042002,
    name: 'Arc Testnet',
    rpcUrl: 'https://rpc.testnet.arc.network',
    blockExplorer: 'https://testnet.arcscan.app',
    nativeCurrency: {
      name: 'USDC',
      symbol: 'USDC',
      decimals: 18
    }
  }
}
