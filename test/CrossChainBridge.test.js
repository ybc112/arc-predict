const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("CrossChainBridge", function () {
  let bridge;
  let owner, validator, user1, user2;
  
  beforeEach(async function () {
    [owner, validator, user1, user2] = await ethers.getSigners();
    
    const CrossChainBridge = await ethers.getContractFactory("CrossChainBridge");
    bridge = await CrossChainBridge.deploy();
    await bridge.waitForDeployment();
    
    // 添加支持的链
    await bridge.addSupportedChain(1);
    await bridge.addSupportedChain(56);
    
    // 向桥充值
    await bridge.depositToBridge({ value: ethers.parseEther("10.0") });
  });
  
  describe("跨链转账", function () {
    it("应该成功发起跨链转账", async function () {
      const amount = ethers.parseEther("1.0");
      
      await expect(
        bridge.connect(user1).initiateTransfer(user2.address, 56, { value: amount })
      ).to.emit(bridge, "TransferInitiated");
    });
    
    it("应该拒绝不支持的链", async function () {
      await expect(
        bridge.connect(user1).initiateTransfer(user2.address, 999, {
          value: ethers.parseEther("1.0")
        })
      ).to.be.revertedWith("Target chain not supported");
    });
  });
});
