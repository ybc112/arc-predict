# Cross-Chain Prediction Market

A decentralized prediction market platform with cross-chain asset transfer capabilities, deployed on ARC testnet.

## 📋 Overview

This project contains two core smart contracts:

1. **PredictionMarket.sol** - Decentralized prediction market
   - Create and manage prediction markets
   - User betting functionality
   - Market resolution and prize distribution
   - Fee management system

2. **CrossChainBridge.sol** - Cross-chain bridge
   - Cross-chain asset transfers
   - Multi-validator mechanism
   - Secure asset locking and release
   - Replay attack protection

## 🚀 Features

### Prediction Market
- ✅ Create custom prediction markets (2-10 options)
- ✅ Flexible market duration settings
- ✅ Dynamic odds calculation
- ✅ Automated prize distribution
- ✅ Market cancellation and refund mechanism
- ✅ Platform and creator fee system
- ✅ Real-time market data queries

### Cross-Chain Bridge
- ✅ Multi-chain asset transfers
- ✅ Multi-validator consensus
- ✅ Configurable transfer limits
- ✅ Low fees (default 0.5%)
- ✅ Transfer status tracking
- ✅ Emergency cancellation

## 📦 Tech Stack

- **Solidity** ^0.8.20
- **Hardhat** - Development framework
- **OpenZeppelin** - Secure smart contract library
- **Ethers.js** - Ethereum interaction library
- **Chai** - Testing framework

## 🛠️ Installation

### 1. Clone the repository

```bash
git clone <repository-url>
cd prediction-market-bridge
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment

Copy `.env.example` to `.env` and fill in your configuration:

```bash
cp .env.example .env
```

### 4. Compile contracts

```bash
npm run compile
```

### 5. Run tests

```bash
npm test
```

## 🚢 Deployment

### Deploy to ARC Testnet

```bash
npm run deploy:arc
```

### Deploy to Local Network

```bash
npm run deploy:local
```

## 📖 Usage Guide

See README.md for detailed usage examples.

## 📄 License

MIT License
