const hre = require("hardhat");

// 辅助函数：格式化ETH
function formatEth(wei) {
  return hre.ethers.formatEther(wei);
}

// 辅助函数：解析ETH
function parseEth(eth) {
  return hre.ethers.parseEther(eth);
}

async function main() {
  // 从部署文件读取合约地址
  const fs = require("fs");
  const path = require("path");
  const deploymentsDir = path.join(__dirname, "..", "deployments");
  
  // 获取最新的部署文件
  const files = fs.readdirSync(deploymentsDir)
    .filter(f => f.endsWith('.json'))
    .sort()
    .reverse();
  
  if (files.length === 0) {
    console.error("未找到部署文件，请先运行部署脚本");
    process.exit(1);
  }
  
  const deploymentFile = path.join(deploymentsDir, files[0]);
  const deployment = JSON.parse(fs.readFileSync(deploymentFile, 'utf8'));
  
  console.log(`使用部署文件: ${files[0]}\n`);
  
  const predictionMarketAddress = deployment.contracts.PredictionMarket.address;
  const bridgeAddress = deployment.contracts.CrossChainBridge.address;
  
  // 获取合约实例
  const PredictionMarket = await hre.ethers.getContractFactory("PredictionMarket");
  const predictionMarket = PredictionMarket.attach(predictionMarketAddress);
  
  const CrossChainBridge = await hre.ethers.getContractFactory("CrossChainBridge");
  const bridge = CrossChainBridge.attach(bridgeAddress);
  
  const [signer] = await hre.ethers.getSigners();
  console.log("当前账户:", signer.address);
  console.log("账户余额:", formatEth(await hre.ethers.provider.getBalance(signer.address)), "ETH\n");
  
  // ========== 预测市场交互示例 ==========
  console.log("=".repeat(60));
  console.log("预测市场交互示例");
  console.log("=".repeat(60) + "\n");
  
  // 1. 创建市场
  console.log("1. 创建预测市场...");
  const question = "2024年比特币价格会超过10万美元吗？";
  const options = ["会", "不会"];
  const duration = 7 * 24 * 60 * 60; // 7天
  const creatorFee = 100; // 1%
  
  const createTx = await predictionMarket.createMarket(
    question,
    options,
    duration,
    creatorFee
  );
  const createReceipt = await createTx.wait();
  
  // 从事件中获取市场ID
  const marketCreatedEvent = createReceipt.logs.find(
    log => log.fragment && log.fragment.name === 'MarketCreated'
  );
  const marketId = marketCreatedEvent.args[0];
  
  console.log("✅ 市场创建成功! Market ID:", marketId.toString());
  
  // 2. 查询市场信息
  console.log("\n2. 查询市场信息...");
  const market = await predictionMarket.getMarket(marketId);
  console.log("市场问题:", market.question);
  console.log("选项:", market.options);
  console.log("结束时间:", new Date(Number(market.endTime) * 1000).toLocaleString());
  console.log("总奖池:", formatEth(market.totalPool), "ETH");
  console.log("状态:", ["Active", "Closed", "Resolved", "Cancelled"][market.status]);
  
  // 3. 下注
  console.log("\n3. 在市场上下注...");
  const betAmount = parseEth("0.1");
  const betOption = 0; // 选择第一个选项
  
  const betTx = await predictionMarket.placeBet(marketId, betOption, {
    value: betAmount
  });
  await betTx.wait();
  console.log("✅ 下注成功! 金额:", formatEth(betAmount), "ETH, 选项:", options[betOption]);
  
  // 4. 查询用户下注
  console.log("\n4. 查询用户下注...");
  const userBets = await predictionMarket.getUserBets(marketId, signer.address);
  console.log("用户下注数量:", userBets.length);
  for (let i = 0; i < userBets.length; i++) {
    const bet = userBets[i];
    console.log(`  下注 ${i + 1}:`, formatEth(bet.amount), "ETH, 选项:", options[bet.option]);
  }
  
  // 5. 计算潜在奖金
  console.log("\n5. 计算潜在奖金...");
  const potentialWinnings = await predictionMarket.calculatePotentialWinnings(
    marketId,
    betOption,
    betAmount
  );
  console.log("如果获胜，潜在奖金:", formatEth(potentialWinnings), "ETH");
  
  // ========== 跨链桥交互示例 ==========
  console.log("\n" + "=".repeat(60));
  console.log("跨链桥交互示例");
  console.log("=".repeat(60) + "\n");
  
  // 1. 查询桥合约信息
  console.log("1. 查询桥合约信息...");
  const bridgeBalance = await bridge.getBridgeBalance();
  const bridgeFee = await bridge.bridgeFee();
  const minTransfer = await bridge.minTransferAmount();
  const maxTransfer = await bridge.maxTransferAmount();
  
  console.log("桥合约余额:", formatEth(bridgeBalance), "ETH");
  console.log("桥接费用:", (Number(bridgeFee) / 100).toFixed(2), "%");
  console.log("最小转账:", formatEth(minTransfer), "ETH");
  console.log("最大转账:", formatEth(maxTransfer), "ETH");
  
  // 2. 发起跨链转账
  console.log("\n2. 发起跨链转账...");
  const transferAmount = parseEth("0.05");
  const targetChainId = 56; // BSC
  const recipient = signer.address; // 转给自己作为示例
  
  const transferTx = await bridge.initiateTransfer(recipient, targetChainId, {
    value: transferAmount
  });
  const transferReceipt = await transferTx.wait();
  
  // 从事件中获取转账ID
  const transferInitiatedEvent = transferReceipt.logs.find(
    log => log.fragment && log.fragment.name === 'TransferInitiated'
  );
  const transferId = transferInitiatedEvent.args[0];
  
  console.log("✅ 跨链转账发起成功! Transfer ID:", transferId.toString());
  
  // 3. 查询转账信息
  console.log("\n3. 查询转账信息...");
  const transfer = await bridge.getTransfer(transferId);
  console.log("发送者:", transfer.sender);
  console.log("接收者:", transfer.recipient);
  console.log("金额:", formatEth(transfer.amount), "ETH");
  console.log("源链ID:", transfer.sourceChainId.toString());
  console.log("目标链ID:", transfer.targetChainId.toString());
  console.log("状态:", ["Pending", "Completed", "Cancelled", "Failed"][transfer.status]);
  
  // 4. 查询用户所有转账
  console.log("\n4. 查询用户所有转账...");
  const userTransfers = await bridge.getUserTransfers(signer.address);
  console.log("用户转账数量:", userTransfers.length);
  
  // 5. 计算转账费用
  console.log("\n5. 计算转账费用...");
  const fee = await bridge.calculateFee(transferAmount);
  console.log("转账金额:", formatEth(transferAmount), "ETH");
  console.log("手续费:", formatEth(fee), "ETH");
  console.log("实际到账:", formatEth(transferAmount - fee), "ETH");
  
  console.log("\n" + "=".repeat(60));
  console.log("交互完成！");
  console.log("=".repeat(60) + "\n");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
