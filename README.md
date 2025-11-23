# 🎯 Arc Predict - Cross-Chain Prediction Market

A decentralized prediction market platform built on Arc blockchain with cross-chain asset transfer capabilities.

## ✨ Features

### 🎲 Market Types
- **Yes/No Markets** - Binary outcome predictions
- **Multiple Choice** - 2-10 options
- **Scalar Markets** - Numerical range predictions
- **Categorical Markets** - Predefined category selection

### 🏷️ Categories
- ₿ Cryptocurrency
- ⚽ Sports
- 🏛️ Politics
- 🎬 Entertainment
- 💻 Technology
- 📈 Finance
- 🔬 Science
- 🌤️ Weather
- 🎲 Other

### 🚀 Key Features
- **Multi-Chain Support** - Cross-chain asset transfers
- **Quick Templates** - Pre-built market templates
- **Advanced Filtering** - Search, sort, and filter markets
- **Real-time Updates** - Live market data
- **Responsive Design** - Works on all devices

## 🛠️ Tech Stack

### Smart Contracts
- Solidity ^0.8.20
- Hardhat
- OpenZeppelin Contracts
- Ethers.js v6

### Frontend
- React 18
- Vite
- TailwindCSS
- React Router v6
- Ethers.js v6
- React Hot Toast
- Lucide React Icons

### Blockchain
- Arc Testnet (Chain ID: 5042002)
- Support for Ethereum, BSC, Polygon, Arbitrum

## 📦 Installation

### Prerequisites
- Node.js v18+
- npm or yarn
- MetaMask wallet

### Clone Repository
```bash
git clone https://github.com/ybc112/arc-predict.git
cd arc-predict
```

### Install Dependencies
```bash
# Install root dependencies
npm install

# Install frontend dependencies
cd frontend
npm install
```

### Environment Setup
Create a `.env` file in the root directory:
```env
PRIVATE_KEY=your_private_key_here
ARC_TESTNET_RPC=https://rpc-testnet.arcscan.net
ETHERSCAN_API_KEY=your_api_key_here
```

## 🚀 Quick Start

### Run Frontend Development Server
```bash
cd frontend
npm run dev
```
Visit: http://localhost:5173

### Compile Smart Contracts
```bash
npx hardhat compile
```

### Deploy Contracts
```bash
# Deploy to Arc Testnet
npx hardhat run scripts/deploy.js --network arcTestnet
```

### Export ABIs
```bash
npm run export-abi
```

## 📝 Usage

### Create a Market
1. Navigate to `/create`
2. Select market type and category
3. Fill in market details
4. Review and create

### Browse Markets
1. Navigate to `/markets`
2. Use category filters
3. Search for specific markets
4. Sort by newest, popular, or ending soon

### Place a Bet
1. Click on a market card
2. Select your prediction
3. Enter bet amount
4. Confirm transaction

### Cross-Chain Transfer
1. Navigate to `/bridge`
2. Select source and target chains
3. Enter amount and recipient address
4. Initiate transfer

## 🔧 Configuration

### Network Configuration
Edit `hardhat.config.js` to add/modify networks:
```javascript
networks: {
  arcTestnet: {
    url: process.env.ARC_TESTNET_RPC,
    chainId: 5042002,
    accounts: [process.env.PRIVATE_KEY]
  }
}
```

### Contract Addresses
Update `frontend/src/config/contracts.js`:
```javascript
export const CONTRACTS = {
  PredictionMarket: '0xYourContractAddress',
  CrossChainBridge: '0xYourBridgeAddress'
}
```

## 📚 Project Structure

```
arc-predict/
├── contracts/              # Smart contracts
│   ├── PredictionMarket.sol
│   └── CrossChainBridge.sol
├── scripts/               # Deployment scripts
│   ├── deploy.js
│   ├── exportABI.js
│   └── checkBridge.js
├── frontend/              # React frontend
│   ├── src/
│   │   ├── components/   # React components
│   │   ├── pages/        # Page components
│   │   ├── hooks/        # Custom hooks
│   │   └── config/       # Configuration files
│   └── public/           # Static assets
├── test/                 # Contract tests
├── hardhat.config.js     # Hardhat configuration
└── package.json          # Dependencies
```

## 🌐 Deployment

### Deploy to Vercel
1. Push code to GitHub
2. Import project in Vercel
3. Configure build settings:
   - Build Command: `cd frontend && npm install && npm run build`
   - Output Directory: `frontend/dist`
4. Deploy

### Deploy Smart Contracts
```bash
# Deploy to Arc Testnet
npx hardhat run scripts/deploy.js --network arcTestnet

# Verify contracts
npx hardhat verify --network arcTestnet CONTRACT_ADDRESS
```

## 🧪 Testing

### Run Contract Tests
```bash
npx hardhat test
```

### Run Frontend Tests
```bash
cd frontend
npm run test
```

## 📖 Documentation

- [Enhanced Features](./frontend/STYLE_UPDATES.md)
- [ARC Testnet Setup](./ARC_TESTNET_SETUP.md)
- [Quick Start Guide](./frontend/QUICK_START.md)

## 🔐 Security

- Smart contracts use OpenZeppelin libraries
- ReentrancyGuard protection
- Pausable functionality
- Access control mechanisms

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

This project is licensed under the MIT License.

## 🔗 Links

- **Live Demo**: https://arc-predict.vercel.app
- **GitHub**: https://github.com/ybc112/arc-predict
- **Arc Testnet Explorer**: https://testnet.arcscan.net

## 💬 Support

For support, please open an issue on GitHub or contact the team.

## 🎉 Acknowledgments

- Inspired by Polymarket
- Built with OpenZeppelin
- Powered by Arc Blockchain

---

**Made with ❤️ by the Arc Predict Team**
