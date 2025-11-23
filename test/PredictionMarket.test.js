const { expect } = require("chai");
const { ethers } = require("hardhat");
const { time } = require("@nomicfoundation/hardhat-network-helpers");

describe("PredictionMarket", function () {
  let predictionMarket;
  let owner, user1, user2;
  
  beforeEach(async function () {
    [owner, user1, user2] = await ethers.getSigners();
    
    const PredictionMarket = await ethers.getContractFactory("PredictionMarket");
    predictionMarket = await PredictionMarket.deploy();
    await predictionMarket.waitForDeployment();
  });
  
  describe("市场创建", function () {
    it("应该成功创建市场", async function () {
      const question = "测试问题？";
      const options = ["选项1", "选项2"];
      const duration = 7 * 24 * 60 * 60; // 7天
      const creatorFee = 100; // 1%
      
      await expect(
        predictionMarket.createMarket(question, options, duration, creatorFee)
      ).to.emit(predictionMarket, "MarketCreated");
      
      const market = await predictionMarket.getMarket(0);
      expect(market.question).to.equal(question);
      expect(market.options.length).to.equal(2);
      expect(market.creator).to.equal(owner.address);
    });
    
    it("应该拒绝少于2个选项的市场", async function () {
      await expect(
        predictionMarket.createMarket("问题", ["选项1"], 3600, 100)
      ).to.be.revertedWith("At least 2 options required");
    });
    
    it("应该拒绝过高的创建者费用", async function () {
      await expect(
        predictionMarket.createMarket("问题", ["选项1", "选项2"], 3600, 1500)
      ).to.be.revertedWith("Creator fee too high");
    });
  });
  
  describe("下注", function () {
    let marketId;
    
    beforeEach(async function () {
      const tx = await predictionMarket.createMarket(
        "测试问题",
        ["是", "否"],
        7 * 24 * 60 * 60,
        100
      );
      const receipt = await tx.wait();
      marketId = receipt.logs[0].args[0];
    });
    
    it("应该允许用户下注", async function () {
      const betAmount = ethers.parseEther("0.1");
      
      await expect(
        predictionMarket.connect(user1).placeBet(marketId, 0, { value: betAmount })
      ).to.emit(predictionMarket, "BetPlaced");
      
      const market = await predictionMarket.getMarket(marketId);
      expect(market.totalPool).to.equal(betAmount);
    });
    
    it("应该拒绝低于最小金额的下注", async function () {
      const betAmount = ethers.parseEther("0.0001");
      
      await expect(
        predictionMarket.connect(user1).placeBet(marketId, 0, { value: betAmount })
      ).to.be.revertedWith("Minimum bet is 0.001 ETH");
    });
    
    it("应该拒绝无效的选项", async function () {
      const betAmount = ethers.parseEther("0.1");
      
      await expect(
        predictionMarket.connect(user1).placeBet(marketId, 5, { value: betAmount })
      ).to.be.revertedWith("Invalid option");
    });
    
    it("应该正确记录用户下注", async function () {
      const betAmount = ethers.parseEther("0.1");
      
      await predictionMarket.connect(user1).placeBet(marketId, 0, { value: betAmount });
      
      const userBets = await predictionMarket.getUserBets(marketId, user1.address);
      expect(userBets.length).to.equal(1);
      expect(userBets[0].amount).to.equal(betAmount);
      expect(userBets[0].option).to.equal(0);
    });
  });
  
  describe("市场结算", function () {
    let marketId;
    
    beforeEach(async function () {
      const tx = await predictionMarket.createMarket(
        "测试问题",
        ["是", "否"],
        3600, // 1小时
        100
      );
      const receipt = await tx.wait();
      marketId = receipt.logs[0].args[0];
      
      // 用户下注
      await predictionMarket.connect(user1).placeBet(marketId, 0, {
        value: ethers.parseEther("1.0")
      });
      await predictionMarket.connect(user2).placeBet(marketId, 1, {
        value: ethers.parseEther("1.0")
      });
    });
    
    it("应该允许owner结算市场", async function () {
      // 快进时间
      await time.increase(3601);
      
      await expect(
        predictionMarket.resolveMarket(marketId, 0)
      ).to.emit(predictionMarket, "MarketResolved");
      
      const market = await predictionMarket.getMarket(marketId);
      expect(market.resolved).to.be.true;
      expect(market.winningOption).to.equal(0);
    });
    
    it("应该拒绝在市场结束前结算", async function () {
      await expect(
        predictionMarket.resolveMarket(marketId, 0)
      ).to.be.revertedWith("Market not ended yet");
    });
    
    it("应该允许获胜者领取奖金", async function () {
      await time.increase(3601);
      await predictionMarket.resolveMarket(marketId, 0);
      
      const balanceBefore = await ethers.provider.getBalance(user1.address);
      
      const tx = await predictionMarket.connect(user1).claimWinnings(marketId);
      const receipt = await tx.wait();
      const gasUsed = receipt.gasUsed * receipt.gasPrice;
      
      const balanceAfter = await ethers.provider.getBalance(user1.address);
      
      // 用户应该收到奖金（减去gas费用）
      expect(balanceAfter).to.be.gt(balanceBefore - gasUsed);
    });
  });
  
  describe("市场取消", function () {
    let marketId;
    
    beforeEach(async function () {
      const tx = await predictionMarket.createMarket(
        "测试问题",
        ["是", "否"],
        3600,
        100
      );
      const receipt = await tx.wait();
      marketId = receipt.logs[0].args[0];
      
      await predictionMarket.connect(user1).placeBet(marketId, 0, {
        value: ethers.parseEther("1.0")
      });
    });
    
    it("应该允许owner取消市场", async function () {
      await expect(
        predictionMarket.cancelMarket(marketId)
      ).to.emit(predictionMarket, "MarketCancelled");
    });
    
    it("应该允许用户从取消的市场退款", async function () {
      await predictionMarket.cancelMarket(marketId);
      
      const balanceBefore = await ethers.provider.getBalance(user1.address);
      
      const tx = await predictionMarket.connect(user1).refundBets(marketId);
      const receipt = await tx.wait();
      const gasUsed = receipt.gasUsed * receipt.gasPrice;
      
      const balanceAfter = await ethers.provider.getBalance(user1.address);
      
      // 用户应该收到退款
      expect(balanceAfter).to.be.gt(balanceBefore - gasUsed);
    });
  });
  
  describe("费用管理", function () {
    it("应该允许owner更新平台费用", async function () {
      await predictionMarket.updatePlatformFee(300);
      expect(await predictionMarket.platformFee()).to.equal(300);
    });
    
    it("应该拒绝过高的平台费用", async function () {
      await expect(
        predictionMarket.updatePlatformFee(1500)
      ).to.be.revertedWith("Fee too high");
    });
  });
});
