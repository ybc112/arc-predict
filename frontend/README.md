# Arc Prediction Market - 前端

基于 React + Vite + TailwindCSS 构建的现代化 Web3 DApp 前端。

## 🚀 快速开始

### 安装依赖

```bash
cd frontend
npm install
```

### 启动开发服务器

```bash
npm run dev
```

访问 http://localhost:3000

### 构建生产版本

```bash
npm run build
```

## 📁 项目结构

```
frontend/
├── src/
│   ├── components/       # 可复用组件
│   │   └── Navbar.jsx   # 导航栏
│   ├── pages/           # 页面组件
│   │   ├── Home.jsx     # 首页
│   │   ├── Markets.jsx  # 市场列表
│   │   ├── Bridge.jsx   # 跨链桥
│   │   └── CreateMarket.jsx  # 创建市场
│   ├── hooks/           # 自定义 Hooks
│   │   ├── useWallet.js # 钱包连接
│   │   └── useContract.js # 合约交互
│   ├── config/          # 配置文件
│   │   └── contracts.js # 合约地址
│   ├── App.jsx          # 主应用
│   ├── main.jsx         # 入口文件
│   └── index.css        # 全局样式
├── index.html
├── package.json
├── vite.config.js
└── tailwind.config.js
```

## 🎨 功能特性

### 1. 钱包连接
- MetaMask 集成
- 自动切换到 Arc 测试网
- 实时余额显示

### 2. 预测市场
- 浏览所有市场
- 参与预测下注
- 查看市场详情
- 领取奖金

### 3. 创建市场
- 自定义问题和选项
- 设置市场持续时间
- 配置创建者费用

### 4. 跨链桥
- 多链资产转移
- 实时费用计算
- 转账状态追踪

## 🔧 技术栈

- **React 18** - UI 框架
- **Vite** - 构建工具
- **TailwindCSS** - 样式框架
- **ethers.js** - 以太坊交互
- **Zustand** - 状态管理
- **React Router** - 路由
- **Lucide React** - 图标库
- **React Hot Toast** - 通知提示

## 📝 配置说明

### 更新合约地址

编辑 `src/config/contracts.js`:

```javascript
export const CONTRACTS = {
  PREDICTION_MARKET: '你的预测市场合约地址',
  BRIDGE: '你的跨链桥合约地址'
}
```

### 网络配置

默认配置为 Arc 测试网，如需修改请编辑 `src/hooks/useWallet.js`。

## 🎯 使用指南

### 1. 连接钱包
点击右上角"连接钱包"按钮，授权 MetaMask 连接。

### 2. 浏览市场
在"市场"页面查看所有活跃的预测市场。

### 3. 参与预测
点击市场卡片，选择选项并输入下注金额。

### 4. 创建市场
在"创建市场"页面填写问题、选项等信息。

### 5. 跨链转账
在"跨链桥"页面选择源链、目标链，输入金额和接收地址。

## 🔐 安全提示

- 仅在测试网使用
- 不要使用主网钱包私钥
- 检查合约地址是否正确
- 确认交易前仔细核对信息

## 📄 许可证

MIT License
