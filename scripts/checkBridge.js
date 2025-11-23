const hre = require("hardhat");

async function main() {
  const bridgeAddress = "0x46d868c46865898FA2553D4e9702E85F062EB9C7";
  
  const bridge = await hre.ethers.getContractAt("CrossChainBridge", bridgeAddress);
  
  console.log("=".repeat(60));
  console.log("跨链桥合约状态检查");
  console.log("=".repeat(60));
  console.log("\n合约地址:", bridgeAddress);
  
  // 检查基本信息
  const bridgeFee = await bridge.bridgeFee();
  const minAmount = await bridge.minTransferAmount();
  const maxAmount = await bridge.maxTransferAmount();
  const balance = await hre.ethers.provider.getBalance(bridgeAddress);
  
  console.log("\n基本信息:");
  console.log("  桥接费用:", (Number(bridgeFee) / 100).toFixed(2), "%");
  console.log("  最小转账:", hre.ethers.formatEther(minAmount), "ETH");
  console.log("  最大转账:", hre.ethers.formatEther(maxAmount), "ETH");
  console.log("  合约余额:", hre.ethers.formatEther(balance), "ETH");
  
  // 检查支持的链
  console.log("\n支持的链:");
  const chainIds = [1, 56, 137, 42161, 5042002];
  for (const chainId of chainIds) {
    const isSupported = await bridge.isChainSupported(chainId);
    const chainNames = {
      1: "Ethereum",
      56: "BSC",
      137: "Polygon",
      42161: "Arbitrum",
      5042002: "Arc Testnet"
    };
    console.log(`  ${chainNames[chainId] || chainId}: ${isSupported ? "✅ 支持" : "❌ 不支持"}`);
  }
  
  // 检查验证者
  const [deployer] = await hre.ethers.getSigners();
  const isValidator = await bridge.isValidator(deployer.address);
  console.log("\n验证者信息:");
  console.log("  当前账户:", deployer.address);
  console.log("  是否为验证者:", isValidator ? "✅ 是" : "❌ 否");
  
  console.log("\n" + "=".repeat(60));
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
