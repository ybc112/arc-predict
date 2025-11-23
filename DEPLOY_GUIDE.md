# 🚀 部署指南 - GitHub + Vercel

## 📋 准备工作

### 1. 确保文件准备完毕
- ✅ `.gitignore` - 已配置忽略文件
- ✅ `vercel.json` - Vercel 配置文件
- ✅ `README.md` - 项目说明文档
- ✅ `.env.example` - 环境变量示例

### 2. 检查前端配置
确保 `frontend/src/config/contracts.js` 中的合约地址正确：
```javascript
export const CONTRACTS = {
  PredictionMarket: '0xE46b0bFdE7A5D5941cBE95e03E8a6e9910afedBf',
  CrossChainBridge: '0x46d868c46865898FA2553D4e9702E85F062EB9C7'
}
```

## 🔧 部署步骤

### Step 1: 初始化 Git 仓库

```bash
# 在项目根目录执行
git init
git add .
git commit -m "Initial commit: Arc Predict - Cross-Chain Prediction Market"
```

### Step 2: 创建 GitHub 仓库并推送

```bash
# 添加远程仓库（替换为你的仓库地址）
git remote add origin https://github.com/ybc112/arc-predict.git

# 推送到 GitHub
git branch -M main
git push -u origin main
```

### Step 3: 部署到 Vercel

#### 方式 1: 通过 Vercel 网站（推荐）

1. 访问 https://vercel.com
2. 使用 GitHub 账号登录
3. 点击 "New Project"
4. 导入你的 GitHub 仓库 `ybc112/arc-predict`
5. Vercel 会自动检测到 `vercel.json` 配置
6. 点击 "Deploy"
7. 等待部署完成

#### 方式 2: 通过 Vercel CLI

```bash
# 安装 Vercel CLI（如果还没安装）
npm install -g vercel

# 登录 Vercel
vercel login

# 部署项目
vercel

# 部署到生产环境
vercel --prod
```

## 📝 完整命令清单

### 首次部署

```bash
# 1. 初始化 Git
git init

# 2. 添加所有文件
git add .

# 3. 提交
git commit -m "Initial commit: Arc Predict - Cross-Chain Prediction Market"

# 4. 添加远程仓库
git remote add origin https://github.com/ybc112/arc-predict.git

# 5. 推送到 GitHub
git branch -M main
git push -u origin main
```

### 后续更新

```bash
# 1. 添加修改的文件
git add .

# 2. 提交更改
git commit -m "Update: 描述你的更改"

# 3. 推送到 GitHub
git push

# Vercel 会自动检测到更新并重新部署
```

## 🔍 验证部署

### 检查 GitHub
1. 访问 https://github.com/ybc112/arc-predict
2. 确认所有文件已上传
3. 检查 README.md 显示正常

### 检查 Vercel
1. 访问 Vercel Dashboard
2. 查看部署状态
3. 点击项目查看部署日志
4. 访问生成的 URL 测试应用

## ⚙️ Vercel 配置说明

### 自动配置（通过 vercel.json）
```json
{
  "buildCommand": "cd frontend && npm install && npm run build",
  "outputDirectory": "frontend/dist",
  "framework": "vite"
}
```

### 手动配置（如果需要）
- **Framework Preset**: Vite
- **Root Directory**: `./`
- **Build Command**: `cd frontend && npm install && npm run build`
- **Output Directory**: `frontend/dist`
- **Install Command**: `npm install`

## 🌐 自定义域名（可选）

### 在 Vercel 中添加域名
1. 进入项目设置
2. 点击 "Domains"
3. 添加你的域名
4. 按照提示配置 DNS

## 🔐 环境变量（如果需要）

如果前端需要环境变量：

1. 在 Vercel 项目设置中
2. 进入 "Environment Variables"
3. 添加变量：
   - `VITE_PREDICTION_MARKET_ADDRESS`
   - `VITE_CROSS_CHAIN_BRIDGE_ADDRESS`
   - 等等...

## 📊 部署后检查清单

- [ ] GitHub 仓库创建成功
- [ ] 所有文件已推送到 GitHub
- [ ] Vercel 项目创建成功
- [ ] 应用部署成功
- [ ] 可以访问部署的 URL
- [ ] 钱包连接功能正常
- [ ] 市场创建功能正常
- [ ] 跨链桥功能正常

## 🐛 常见问题

### Q: Git push 失败？
```bash
# 如果是首次推送，可能需要设置用户信息
git config --global user.name "ybc112"
git config --global user.email "your-email@example.com"
```

### Q: Vercel 构建失败？
- 检查 `vercel.json` 配置是否正确
- 查看 Vercel 部署日志
- 确保 `frontend/package.json` 中的依赖完整

### Q: 部署后页面空白？
- 检查浏览器控制台错误
- 确认合约地址配置正确
- 检查网络连接

### Q: 如何回滚到之前的版本？
1. 在 Vercel Dashboard 中
2. 进入 "Deployments"
3. 找到之前的部署
4. 点击 "Promote to Production"

## 🔄 持续集成

Vercel 会自动：
- 监听 GitHub 仓库的 push 事件
- 自动构建和部署
- 为每个 PR 创建预览部署
- 主分支自动部署到生产环境

## 📱 分享你的应用

部署完成后，你会得到一个 URL，例如：
- `https://arc-predict.vercel.app`
- `https://arc-predict-ybc112.vercel.app`

分享这个 URL 给其他人即可访问！

## 🎉 完成！

恭喜！你的预测市场应用已经成功部署到 GitHub 和 Vercel！

---

**需要帮助？** 查看 [Vercel 文档](https://vercel.com/docs) 或 [GitHub 文档](https://docs.github.com)
