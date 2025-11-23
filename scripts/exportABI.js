const fs = require('fs');
const path = require('path');

// 读取编译后的合约 JSON 文件
const predictionMarketPath = path.join(__dirname, '../artifacts/contracts/PredictionMarket.sol/PredictionMarket.json');
const bridgePath = path.join(__dirname, '../artifacts/contracts/CrossChainBridge.sol/CrossChainBridge.json');

const predictionMarketJson = JSON.parse(fs.readFileSync(predictionMarketPath, 'utf8'));
const bridgeJson = JSON.parse(fs.readFileSync(bridgePath, 'utf8'));

// 创建 ABI 导出文件
const abiExport = `// Auto-generated ABI file
// Generated at: ${new Date().toISOString()}

export const PREDICTION_MARKET_ABI = ${JSON.stringify(predictionMarketJson.abi, null, 2)};

export const BRIDGE_ABI = ${JSON.stringify(bridgeJson.abi, null, 2)};
`;

// 写入前端目录
const outputPath = path.join(__dirname, '../frontend/src/config/abi.js');
fs.writeFileSync(outputPath, abiExport);

console.log('✅ ABI 文件已导出到:', outputPath);
console.log('   - PredictionMarket ABI:', predictionMarketJson.abi.length, '个函数/事件');
console.log('   - Bridge ABI:', bridgeJson.abi.length, '个函数/事件');
