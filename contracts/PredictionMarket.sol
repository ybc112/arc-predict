// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "@openzeppelin/contracts/utils/Pausable.sol";

/**
 * @title PredictionMarket
 * @dev 去中心化预测市场合约，支持创建市场、下注、结算等功能
 */
contract PredictionMarket is Ownable, ReentrancyGuard, Pausable {
    
    // 市场状态枚举
    enum MarketStatus {
        Active,      // 活跃中，可以下注
        Closed,      // 已关闭，不能下注
        Resolved,    // 已结算
        Cancelled    // 已取消
    }
    
    // 市场结构
    struct Market {
        uint256 id;
        string question;           // 预测问题
        string[] options;          // 选项列表
        uint256 endTime;           // 结束时间
        uint256 resolveTime;       // 结算时间
        MarketStatus status;       // 市场状态
        uint256 winningOption;     // 获胜选项索引
        uint256 totalPool;         // 总奖池
        address creator;           // 创建者
        uint256 creatorFee;        // 创建者费用百分比 (basis points, 100 = 1%)
        bool resolved;             // 是否已结算
    }
    
    // 下注结构
    struct Bet {
        address bettor;
        uint256 marketId;
        uint256 option;
        uint256 amount;
        bool claimed;
    }
    
    // 状态变量
    uint256 public marketCount;
    uint256 public platformFee = 200; // 2% 平台费用 (basis points)
    uint256 public constant MAX_FEE = 1000; // 最大10%费用
    
    mapping(uint256 => Market) public markets;
    mapping(uint256 => mapping(uint256 => uint256)) public optionPools; // marketId => option => amount
    mapping(uint256 => Bet[]) public marketBets; // marketId => bets
    mapping(address => uint256[]) public userBets; // user => betIds
    mapping(uint256 => mapping(address => uint256[])) public userMarketBets; // marketId => user => betIndices
    
    uint256 public collectedFees;
    
    // 事件
    event MarketCreated(
        uint256 indexed marketId,
        address indexed creator,
        string question,
        uint256 endTime,
        uint256 optionCount
    );
    
    event BetPlaced(
        uint256 indexed marketId,
        address indexed bettor,
        uint256 option,
        uint256 amount,
        uint256 betIndex
    );
    
    event MarketResolved(
        uint256 indexed marketId,
        uint256 winningOption,
        uint256 totalPool
    );
    
    event MarketCancelled(uint256 indexed marketId);
    
    event WinningsClaimed(
        uint256 indexed marketId,
        address indexed bettor,
        uint256 amount
    );
    
    event PlatformFeeUpdated(uint256 newFee);
    event FeesWithdrawn(address indexed to, uint256 amount);
    
    constructor() Ownable(msg.sender) {}
    
    /**
     * @dev 创建新的预测市场
     * @param _question 预测问题
     * @param _options 选项列表
     * @param _duration 持续时间（秒）
     * @param _creatorFee 创建者费用（basis points）
     */
    function createMarket(
        string memory _question,
        string[] memory _options,
        uint256 _duration,
        uint256 _creatorFee
    ) external whenNotPaused returns (uint256) {
        require(_options.length >= 2, "At least 2 options required");
        require(_options.length <= 10, "Maximum 10 options allowed");
        require(_duration >= 1 hours, "Duration must be at least 1 hour");
        require(_duration <= 365 days, "Duration too long");
        require(_creatorFee <= MAX_FEE, "Creator fee too high");
        
        uint256 marketId = marketCount++;
        uint256 endTime = block.timestamp + _duration;
        
        markets[marketId] = Market({
            id: marketId,
            question: _question,
            options: _options,
            endTime: endTime,
            resolveTime: 0,
            status: MarketStatus.Active,
            winningOption: 0,
            totalPool: 0,
            creator: msg.sender,
            creatorFee: _creatorFee,
            resolved: false
        });
        
        emit MarketCreated(marketId, msg.sender, _question, endTime, _options.length);
        
        return marketId;
    }
    
    /**
     * @dev 在市场上下注
     * @param _marketId 市场ID
     * @param _option 选择的选项索引
     */
    function placeBet(uint256 _marketId, uint256 _option) 
        external 
        payable 
        nonReentrant 
        whenNotPaused 
    {
        Market storage market = markets[_marketId];
        
        require(market.status == MarketStatus.Active, "Market not active");
        require(block.timestamp < market.endTime, "Market ended");
        require(_option < market.options.length, "Invalid option");
        require(msg.value > 0, "Bet amount must be greater than 0");
        require(msg.value >= 0.001 ether, "Minimum bet is 0.001 ETH");
        
        // 记录下注
        Bet memory newBet = Bet({
            bettor: msg.sender,
            marketId: _marketId,
            option: _option,
            amount: msg.value,
            claimed: false
        });
        
        uint256 betIndex = marketBets[_marketId].length;
        marketBets[_marketId].push(newBet);
        userMarketBets[_marketId][msg.sender].push(betIndex);
        
        // 更新奖池
        optionPools[_marketId][_option] += msg.value;
        market.totalPool += msg.value;
        
        emit BetPlaced(_marketId, msg.sender, _option, msg.value, betIndex);
    }
    
    /**
     * @dev 结算市场
     * @param _marketId 市场ID
     * @param _winningOption 获胜选项索引
     */
    function resolveMarket(uint256 _marketId, uint256 _winningOption) 
        external 
        onlyOwner 
    {
        Market storage market = markets[_marketId];
        
        require(market.status == MarketStatus.Active || market.status == MarketStatus.Closed, "Invalid market status");
        require(block.timestamp >= market.endTime, "Market not ended yet");
        require(_winningOption < market.options.length, "Invalid winning option");
        require(!market.resolved, "Market already resolved");
        
        market.status = MarketStatus.Resolved;
        market.winningOption = _winningOption;
        market.resolveTime = block.timestamp;
        market.resolved = true;
        
        emit MarketResolved(_marketId, _winningOption, market.totalPool);
    }
    
    /**
     * @dev 领取奖金
     * @param _marketId 市场ID
     */
    function claimWinnings(uint256 _marketId) external nonReentrant {
        Market storage market = markets[_marketId];
        
        require(market.status == MarketStatus.Resolved, "Market not resolved");
        
        uint256[] memory betIndices = userMarketBets[_marketId][msg.sender];
        require(betIndices.length > 0, "No bets found");
        
        uint256 totalWinnings = 0;
        uint256 winningPool = optionPools[_marketId][market.winningOption];
        
        require(winningPool > 0, "No winning pool");
        
        for (uint256 i = 0; i < betIndices.length; i++) {
            Bet storage bet = marketBets[_marketId][betIndices[i]];
            
            if (!bet.claimed && bet.option == market.winningOption) {
                // 计算奖金: (用户下注 / 获胜选项总池) * (总池 - 费用)
                uint256 totalFee = platformFee + market.creatorFee;
                uint256 feeAmount = (market.totalPool * totalFee) / 10000;
                uint256 netPool = market.totalPool - feeAmount;
                
                uint256 winnings = (bet.amount * netPool) / winningPool;
                totalWinnings += winnings;
                bet.claimed = true;
            }
        }
        
        require(totalWinnings > 0, "No winnings to claim");
        
        // 收取费用
        uint256 totalFee = platformFee + market.creatorFee;
        uint256 feeAmount = (totalWinnings * totalFee) / (10000 - totalFee);
        uint256 platformFeeAmount = (feeAmount * platformFee) / totalFee;
        uint256 creatorFeeAmount = feeAmount - platformFeeAmount;
        
        collectedFees += platformFeeAmount;
        
        // 转账
        payable(msg.sender).transfer(totalWinnings);
        if (creatorFeeAmount > 0) {
            payable(market.creator).transfer(creatorFeeAmount);
        }
        
        emit WinningsClaimed(_marketId, msg.sender, totalWinnings);
    }
    
    /**
     * @dev 取消市场并退款
     * @param _marketId 市场ID
     */
    function cancelMarket(uint256 _marketId) external onlyOwner {
        Market storage market = markets[_marketId];
        
        require(market.status == MarketStatus.Active || market.status == MarketStatus.Closed, "Invalid market status");
        require(!market.resolved, "Market already resolved");
        
        market.status = MarketStatus.Cancelled;
        
        emit MarketCancelled(_marketId);
    }
    
    /**
     * @dev 从已取消的市场退款
     * @param _marketId 市场ID
     */
    function refundBets(uint256 _marketId) external nonReentrant {
        Market storage market = markets[_marketId];
        
        require(market.status == MarketStatus.Cancelled, "Market not cancelled");
        
        uint256[] memory betIndices = userMarketBets[_marketId][msg.sender];
        require(betIndices.length > 0, "No bets found");
        
        uint256 totalRefund = 0;
        
        for (uint256 i = 0; i < betIndices.length; i++) {
            Bet storage bet = marketBets[_marketId][betIndices[i]];
            
            if (!bet.claimed) {
                totalRefund += bet.amount;
                bet.claimed = true;
            }
        }
        
        require(totalRefund > 0, "No refund available");
        
        payable(msg.sender).transfer(totalRefund);
    }
    
    /**
     * @dev 关闭市场（停止接受新的下注）
     * @param _marketId 市场ID
     */
    function closeMarket(uint256 _marketId) external onlyOwner {
        Market storage market = markets[_marketId];
        require(market.status == MarketStatus.Active, "Market not active");
        market.status = MarketStatus.Closed;
    }
    
    /**
     * @dev 更新平台费用
     * @param _newFee 新的费用（basis points）
     */
    function updatePlatformFee(uint256 _newFee) external onlyOwner {
        require(_newFee <= MAX_FEE, "Fee too high");
        platformFee = _newFee;
        emit PlatformFeeUpdated(_newFee);
    }
    
    /**
     * @dev 提取平台费用
     */
    function withdrawFees() external onlyOwner {
        uint256 amount = collectedFees;
        require(amount > 0, "No fees to withdraw");
        
        collectedFees = 0;
        payable(owner()).transfer(amount);
        
        emit FeesWithdrawn(owner(), amount);
    }
    
    /**
     * @dev 暂停合约
     */
    function pause() external onlyOwner {
        _pause();
    }
    
    /**
     * @dev 恢复合约
     */
    function unpause() external onlyOwner {
        _unpause();
    }
    
    // 查询函数
    
    /**
     * @dev 获取市场详情
     */
    function getMarket(uint256 _marketId) external view returns (Market memory) {
        return markets[_marketId];
    }
    
    /**
     * @dev 获取市场的所有选项
     */
    function getMarketOptions(uint256 _marketId) external view returns (string[] memory) {
        return markets[_marketId].options;
    }
    
    /**
     * @dev 获取用户在某个市场的下注
     */
    function getUserBets(uint256 _marketId, address _user) external view returns (Bet[] memory) {
        uint256[] memory betIndices = userMarketBets[_marketId][_user];
        Bet[] memory bets = new Bet[](betIndices.length);
        
        for (uint256 i = 0; i < betIndices.length; i++) {
            bets[i] = marketBets[_marketId][betIndices[i]];
        }
        
        return bets;
    }
    
    /**
     * @dev 获取选项的奖池金额
     */
    function getOptionPool(uint256 _marketId, uint256 _option) external view returns (uint256) {
        return optionPools[_marketId][_option];
    }
    
    /**
     * @dev 计算潜在奖金
     */
    function calculatePotentialWinnings(
        uint256 _marketId,
        uint256 _option,
        uint256 _betAmount
    ) external view returns (uint256) {
        Market memory market = markets[_marketId];
        
        uint256 currentOptionPool = optionPools[_marketId][_option];
        uint256 newOptionPool = currentOptionPool + _betAmount;
        uint256 newTotalPool = market.totalPool + _betAmount;
        
        uint256 totalFee = platformFee + market.creatorFee;
        uint256 netPool = newTotalPool - (newTotalPool * totalFee / 10000);
        
        return (_betAmount * netPool) / newOptionPool;
    }
    
    /**
     * @dev 获取市场的所有下注
     */
    function getMarketBets(uint256 _marketId) external view returns (Bet[] memory) {
        return marketBets[_marketId];
    }
}
