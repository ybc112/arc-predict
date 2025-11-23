// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "@openzeppelin/contracts/utils/Pausable.sol";

/**
 * @title CrossChainBridge
 * @dev 跨链桥合约，支持资产在不同链之间转移
 */
contract CrossChainBridge is Ownable, ReentrancyGuard, Pausable {
    
    // 跨链转账状态
    enum TransferStatus {
        Pending,      // 待处理
        Completed,    // 已完成
        Cancelled,    // 已取消
        Failed        // 失败
    }
    
    // 跨链转账结构
    struct CrossChainTransfer {
        uint256 id;
        address sender;
        address recipient;
        uint256 amount;
        uint256 sourceChainId;
        uint256 targetChainId;
        uint256 timestamp;
        TransferStatus status;
        bytes32 txHash;          // 目标链交易哈希
        uint256 nonce;
        bool claimed;
    }
    
    // 状态变量
    uint256 public transferCount;
    uint256 public bridgeFee = 50; // 0.5% 桥接费用 (basis points)
    uint256 public minTransferAmount = 0.01 ether;
    uint256 public maxTransferAmount = 100 ether;
    
    mapping(uint256 => CrossChainTransfer) public transfers;
    mapping(address => uint256[]) public userTransfers;
    mapping(bytes32 => bool) public processedTransactions; // 防止重放攻击
    mapping(uint256 => bool) public supportedChains; // 支持的链ID
    mapping(address => bool) public validators; // 验证者地址
    mapping(bytes32 => uint256) public validatorApprovals; // 转账ID => 批准数量
    
    uint256 public requiredApprovals = 2; // 需要的验证者批准数量
    uint256 public validatorCount;
    uint256 public collectedFees;
    
    // 事件
    event TransferInitiated(
        uint256 indexed transferId,
        address indexed sender,
        address indexed recipient,
        uint256 amount,
        uint256 sourceChainId,
        uint256 targetChainId,
        uint256 nonce
    );
    
    event TransferCompleted(
        uint256 indexed transferId,
        bytes32 txHash
    );
    
    event TransferClaimed(
        uint256 indexed transferId,
        address indexed recipient,
        uint256 amount
    );
    
    event TransferCancelled(uint256 indexed transferId);
    
    event ValidatorAdded(address indexed validator);
    event ValidatorRemoved(address indexed validator);
    event ChainSupported(uint256 indexed chainId);
    event ChainUnsupported(uint256 indexed chainId);
    event BridgeFeeUpdated(uint256 newFee);
    event FeesWithdrawn(address indexed to, uint256 amount);
    
    modifier onlyValidator() {
        require(validators[msg.sender], "Not a validator");
        _;
    }
    
    constructor() Ownable(msg.sender) {
        // 添加部署者为第一个验证者
        validators[msg.sender] = true;
        validatorCount = 1;
        emit ValidatorAdded(msg.sender);
    }
    
    /**
     * @dev 初始化跨链转账
     * @param _recipient 接收者地址
     * @param _targetChainId 目标链ID
     */
    function initiateTransfer(
        address _recipient,
        uint256 _targetChainId
    ) external payable nonReentrant whenNotPaused returns (uint256) {
        require(_recipient != address(0), "Invalid recipient");
        require(supportedChains[_targetChainId], "Target chain not supported");
        require(msg.value >= minTransferAmount, "Amount too low");
        require(msg.value <= maxTransferAmount, "Amount too high");
        
        uint256 fee = (msg.value * bridgeFee) / 10000;
        uint256 netAmount = msg.value - fee;
        
        collectedFees += fee;
        
        uint256 transferId = transferCount++;
        uint256 sourceChainId = block.chainid;
        
        transfers[transferId] = CrossChainTransfer({
            id: transferId,
            sender: msg.sender,
            recipient: _recipient,
            amount: netAmount,
            sourceChainId: sourceChainId,
            targetChainId: _targetChainId,
            timestamp: block.timestamp,
            status: TransferStatus.Pending,
            txHash: bytes32(0),
            nonce: transferId,
            claimed: false
        });
        
        userTransfers[msg.sender].push(transferId);
        
        emit TransferInitiated(
            transferId,
            msg.sender,
            _recipient,
            netAmount,
            sourceChainId,
            _targetChainId,
            transferId
        );
        
        return transferId;
    }
    
    /**
     * @dev 验证者批准跨链转账
     * @param _transferId 转账ID
     * @param _txHash 目标链交易哈希
     */
    function approveTransfer(
        uint256 _transferId,
        bytes32 _txHash
    ) external onlyValidator {
        CrossChainTransfer storage transfer = transfers[_transferId];
        
        require(transfer.status == TransferStatus.Pending, "Transfer not pending");
        require(!processedTransactions[_txHash], "Transaction already processed");
        
        bytes32 approvalKey = keccak256(abi.encodePacked(_transferId, msg.sender));
        require(validatorApprovals[approvalKey] == 0, "Already approved");
        
        validatorApprovals[approvalKey] = 1;
        
        // 计算总批准数
        uint256 approvalCount = 0;
        for (uint256 i = 0; i < validatorCount; i++) {
            // 这里简化处理，实际应该遍历所有验证者
            bytes32 key = keccak256(abi.encodePacked(_transferId, msg.sender));
            if (validatorApprovals[key] > 0) {
                approvalCount++;
            }
        }
        
        // 如果达到所需批准数，完成转账
        if (approvalCount >= requiredApprovals) {
            transfer.status = TransferStatus.Completed;
            transfer.txHash = _txHash;
            processedTransactions[_txHash] = true;
            
            emit TransferCompleted(_transferId, _txHash);
        }
    }
    
    /**
     * @dev 在目标链上领取资产
     * @param _transferId 转账ID
     * @param _sourceChainId 源链ID
     * @param _sender 发送者地址
     * @param _amount 金额
     * @param _nonce nonce值
     */
    function claimTransfer(
        uint256 _transferId,
        uint256 _sourceChainId,
        address _sender,
        uint256 _amount,
        uint256 _nonce
    ) external nonReentrant whenNotPaused {
        bytes32 transferHash = keccak256(
            abi.encodePacked(_transferId, _sourceChainId, _sender, msg.sender, _amount, _nonce)
        );
        
        require(!processedTransactions[transferHash], "Transfer already claimed");
        require(address(this).balance >= _amount, "Insufficient bridge balance");
        
        // 验证转账信息（简化版本，实际应该有更复杂的验证）
        processedTransactions[transferHash] = true;
        
        // 创建领取记录
        CrossChainTransfer memory claimRecord = CrossChainTransfer({
            id: _transferId,
            sender: _sender,
            recipient: msg.sender,
            amount: _amount,
            sourceChainId: _sourceChainId,
            targetChainId: block.chainid,
            timestamp: block.timestamp,
            status: TransferStatus.Completed,
            txHash: transferHash,
            nonce: _nonce,
            claimed: true
        });
        
        transfers[transferCount++] = claimRecord;
        
        // 转账给接收者
        payable(msg.sender).transfer(_amount);
        
        emit TransferClaimed(_transferId, msg.sender, _amount);
    }
    
    /**
     * @dev 取消待处理的转账并退款
     * @param _transferId 转账ID
     */
    function cancelTransfer(uint256 _transferId) external nonReentrant {
        CrossChainTransfer storage transfer = transfers[_transferId];
        
        require(transfer.sender == msg.sender, "Not transfer sender");
        require(transfer.status == TransferStatus.Pending, "Transfer not pending");
        require(block.timestamp > transfer.timestamp + 24 hours, "Too early to cancel");
        
        transfer.status = TransferStatus.Cancelled;
        
        // 退款
        payable(msg.sender).transfer(transfer.amount);
        
        emit TransferCancelled(_transferId);
    }
    
    /**
     * @dev 添加验证者
     * @param _validator 验证者地址
     */
    function addValidator(address _validator) external onlyOwner {
        require(_validator != address(0), "Invalid validator address");
        require(!validators[_validator], "Already a validator");
        
        validators[_validator] = true;
        validatorCount++;
        
        emit ValidatorAdded(_validator);
    }
    
    /**
     * @dev 移除验证者
     * @param _validator 验证者地址
     */
    function removeValidator(address _validator) external onlyOwner {
        require(validators[_validator], "Not a validator");
        require(validatorCount > 1, "Cannot remove last validator");
        
        validators[_validator] = false;
        validatorCount--;
        
        emit ValidatorRemoved(_validator);
    }
    
    /**
     * @dev 添加支持的链
     * @param _chainId 链ID
     */
    function addSupportedChain(uint256 _chainId) external onlyOwner {
        require(!supportedChains[_chainId], "Chain already supported");
        supportedChains[_chainId] = true;
        emit ChainSupported(_chainId);
    }
    
    /**
     * @dev 移除支持的链
     * @param _chainId 链ID
     */
    function removeSupportedChain(uint256 _chainId) external onlyOwner {
        require(supportedChains[_chainId], "Chain not supported");
        supportedChains[_chainId] = false;
        emit ChainUnsupported(_chainId);
    }
    
    /**
     * @dev 更新桥接费用
     * @param _newFee 新费用（basis points）
     */
    function updateBridgeFee(uint256 _newFee) external onlyOwner {
        require(_newFee <= 1000, "Fee too high"); // 最大10%
        bridgeFee = _newFee;
        emit BridgeFeeUpdated(_newFee);
    }
    
    /**
     * @dev 更新转账限额
     * @param _minAmount 最小金额
     * @param _maxAmount 最大金额
     */
    function updateTransferLimits(uint256 _minAmount, uint256 _maxAmount) external onlyOwner {
        require(_minAmount < _maxAmount, "Invalid limits");
        minTransferAmount = _minAmount;
        maxTransferAmount = _maxAmount;
    }
    
    /**
     * @dev 更新所需批准数
     * @param _required 所需批准数
     */
    function updateRequiredApprovals(uint256 _required) external onlyOwner {
        require(_required > 0 && _required <= validatorCount, "Invalid approval count");
        requiredApprovals = _required;
    }
    
    /**
     * @dev 提取桥接费用
     */
    function withdrawFees() external onlyOwner {
        uint256 amount = collectedFees;
        require(amount > 0, "No fees to withdraw");
        
        collectedFees = 0;
        payable(owner()).transfer(amount);
        
        emit FeesWithdrawn(owner(), amount);
    }
    
    /**
     * @dev 向桥合约充值（用于支付跨链转账）
     */
    function depositToBridge() external payable onlyOwner {
        require(msg.value > 0, "Must send ETH");
    }
    
    /**
     * @dev 紧急提取（仅限owner）
     */
    function emergencyWithdraw(uint256 _amount) external onlyOwner {
        require(_amount <= address(this).balance, "Insufficient balance");
        payable(owner()).transfer(_amount);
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
     * @dev 获取转账详情
     */
    function getTransfer(uint256 _transferId) external view returns (CrossChainTransfer memory) {
        return transfers[_transferId];
    }
    
    /**
     * @dev 获取用户的所有转账
     */
    function getUserTransfers(address _user) external view returns (uint256[] memory) {
        return userTransfers[_user];
    }
    
    /**
     * @dev 检查地址是否为验证者
     */
    function isValidator(address _address) external view returns (bool) {
        return validators[_address];
    }
    
    /**
     * @dev 检查链是否被支持
     */
    function isChainSupported(uint256 _chainId) external view returns (bool) {
        return supportedChains[_chainId];
    }
    
    /**
     * @dev 获取桥合约余额
     */
    function getBridgeBalance() external view returns (uint256) {
        return address(this).balance;
    }
    
    /**
     * @dev 计算转账费用
     */
    function calculateFee(uint256 _amount) external view returns (uint256) {
        return (_amount * bridgeFee) / 10000;
    }
    
    /**
     * @dev 接收ETH
     */
    receive() external payable {}
}
