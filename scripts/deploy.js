const hre = require("hardhat");

async function main() {
  console.log("开始部署合约到", hre.network.name, "网络...\n");

  // 获取部署账户
  const [deployer] = await hre.ethers.getSigners();
  console.log("部署账户:", deployer.address);
  console.log("账户余额:", hre.ethers.formatEther(await hre.ethers.provider.getBalance(deployer.address)), "ETH\n");

  // 部署 PredictionMarket 合约
  console.log("部署 PredictionMarket 合约...");
  const PredictionMarket = await hre.ethers.getContractFactory("PredictionMarket");
  const predictionMarket = await PredictionMarket.deploy();
  await predictionMarket.waitForDeployment();
  const predictionMarketAddress = await predictionMarket.getAddress();
  console.log("✅ PredictionMarket 部署成功:", predictionMarketAddress);

  // 部署 CrossChainBridge 合约
  console.log("\n部署 CrossChainBridge 合约...");
  const CrossChainBridge = await hre.ethers.getContractFactory("CrossChainBridge");
  const bridge = await CrossChainBridge.deploy();
  await bridge.waitForDeployment();
  const bridgeAddress = await bridge.getAddress();
  console.log("✅ CrossChainBridge 部署成功:", bridgeAddress);

  // 初始化配置
  console.log("\n初始化合约配置...");
  
  // 为桥合约添加支持的链（示例）
  const chainIds = [1, 56, 137, 42161]; // Ethereum, BSC, Polygon, Arbitrum
  for (const chainId of chainIds) {
    try {
      const tx = await bridge.addSupportedChain(chainId);
      await tx.wait();
      console.log(`✅ 添加支持的链: ${chainId}`);
    } catch (error) {
      console.log(`⚠️  链 ${chainId} 可能已经添加`);
    }
  }

  // 向桥合约充值（可选）
  console.log("\n向桥合约充值 1 ETH...");
  const depositTx = await bridge.depositToBridge({ value: hre.ethers.parseEther("1.0") });
  await depositTx.wait();
  console.log("✅ 充值成功");

  // 保存部署信息
  const deploymentInfo = {
    network: hre.network.name,
    chainId: (await hre.ethers.provider.getNetwork()).chainId.toString(),
    deployer: deployer.address,
    timestamp: new Date().toISOString(),
    contracts: {
      PredictionMarket: {
        address: predictionMarketAddress,
        constructorArgs: []
      },
      CrossChainBridge: {
        address: bridgeAddress,
        constructorArgs: []
      }
    }
  };

  console.log("\n" + "=".repeat(60));
  console.log("部署完成！");
  console.log("=".repeat(60));
  console.log("\n合约地址:");
  console.log("  PredictionMarket:", predictionMarketAddress);
  console.log("  CrossChainBridge:", bridgeAddress);
  console.log("\n部署信息已保存\n");

  // 保存到文件
  const fs = require("fs");
  const path = require("path");
  const deploymentsDir = path.join(__dirname, "..", "deployments");
  
  if (!fs.existsSync(deploymentsDir)) {
    fs.mkdirSync(deploymentsDir);
  }
  
  const filename = `${hre.network.name}-${Date.now()}.json`;
  fs.writeFileSync(
    path.join(deploymentsDir, filename),
    JSON.stringify(deploymentInfo, null, 2)
  );
  
  console.log(`部署信息已保存到: deployments/${filename}\n`);

  // 验证合约（如果不是本地网络）
  if (hre.network.name !== "hardhat" && hre.network.name !== "localhost") {
    console.log("等待区块确认后验证合约...");
    console.log("请稍后运行以下命令验证合约:");
    console.log(`npx hardhat verify --network ${hre.network.name} ${predictionMarketAddress}`);
    console.log(`npx hardhat verify --network ${hre.network.name} ${bridgeAddress}`);
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
