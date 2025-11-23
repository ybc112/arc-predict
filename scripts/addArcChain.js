const hre = require("hardhat");

async function main() {
  const bridgeAddress = "0x46d868c46865898FA2553D4e9702E85F062EB9C7";
  
  console.log("添加 Arc Testnet 到支持的链...\n");
  
  const bridge = await hre.ethers.getContractAt("CrossChainBridge", bridgeAddress);
  
  // 添加 Arc Testnet (5042002)
  const arcChainId = 5042002;
  
  try {
    const tx = await bridge.addSupportedChain(arcChainId);
    console.log("交易已发送:", tx.hash);
    
    await tx.wait();
    console.log("✅ Arc Testnet (5042002) 已添加到支持的链列表");
    
    // 验证
    const isSupported = await bridge.isChainSupported(arcChainId);
    console.log("验证结果:", isSupported ? "✅ 支持" : "❌ 不支持");
    
  } catch (error) {
    console.error("❌ 添加失败:", error.message);
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
