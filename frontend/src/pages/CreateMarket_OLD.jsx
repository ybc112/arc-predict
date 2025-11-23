import { useState } from 'react'
import { PlusCircle, X } from 'lucide-react'
import { useContract } from '../hooks/useContract'
import { useWallet } from '../hooks/useWallet'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'

export default function CreateMarket() {
  const [question, setQuestion] = useState('')
  const [options, setOptions] = useState(['', ''])
  const [duration, setDuration] = useState(7)
  const [creatorFee, setCreatorFee] = useState(1)
  const { predictionMarket } = useContract()
  const { account } = useWallet()
  const navigate = useNavigate()
  
  const addOption = () => {
    if (options.length < 10) {
      setOptions([...options, ''])
    }
  }
  
  const removeOption = (index) => {
    if (options.length > 2) {
      setOptions(options.filter((_, i) => i !== index))
    }
  }
  
  const updateOption = (index, value) => {
    const newOptions = [...options]
    newOptions[index] = value
    setOptions(newOptions)
  }
  
  const createMarket = async () => {
    if (!account) {
      toast.error('请先连接钱包')
      return
    }
    
    if (!question.trim()) {
      toast.error('请输入预测问题')
      return
    }
    
    const validOptions = options.filter(opt => opt.trim())
    if (validOptions.length < 2) {
      toast.error('至少需要2个选项')
      return
    }
    
    try {
      const durationInSeconds = duration * 24 * 60 * 60
      const creatorFeeInBasisPoints = creatorFee * 100
      
      const tx = await predictionMarket.createMarket(
        question,
        validOptions,
        durationInSeconds,
        creatorFeeInBasisPoints
      )
      
      toast.loading('创建市场中...')
      await tx.wait()
      toast.success('市场创建成功!')
      
      navigate('/markets')
    } catch (error) {
      console.error('创建市场失败:', error)
      toast.error('创建市场失败')
    }
  }
  
  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <div className="text-center">
        <h1 className="text-4xl font-bold mb-4">
          <span className="bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
            创建预测市场
          </span>
        </h1>
        <p className="text-gray-300">
          创建您自己的预测市场，让社区参与预测
        </p>
      </div>
      
      <div className="glass-card p-8 space-y-6">
        {/* Question */}
        <div>
          <label className="block text-sm text-gray-300 mb-2">
            预测问题 <span className="text-red-400">*</span>
          </label>
          <input
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="例如：2024年比特币价格会超过10万美元吗？"
            className="input-field w-full"
            maxLength={200}
          />
          <div className="text-xs text-gray-400 mt-1 text-right">
            {question.length}/200
          </div>
        </div>
        
        {/* Options */}
        <div>
          <label className="block text-sm text-gray-300 mb-2">
            选项 <span className="text-red-400">*</span>
            <span className="text-gray-500 ml-2">(2-10个选项)</span>
          </label>
          <div className="space-y-3">
            {options.map((option, index) => (
              <div key={index} className="flex items-center space-x-2">
                <input
                  type="text"
                  value={option}
                  onChange={(e) => updateOption(index, e.target.value)}
                  placeholder={`选项 ${index + 1}`}
                  className="input-field flex-1"
                />
                {options.length > 2 && (
                  <button
                    onClick={() => removeOption(index)}
                    className="w-10 h-10 bg-red-500/20 hover:bg-red-500/30 rounded-lg flex items-center justify-center transition-all"
                  >
                    <X className="w-5 h-5 text-red-400" />
                  </button>
                )}
              </div>
            ))}
          </div>
          
          {options.length < 10 && (
            <button
              onClick={addOption}
              className="mt-3 btn-secondary w-full flex items-center justify-center space-x-2"
            >
              <PlusCircle className="w-4 h-4" />
              <span>添加选项</span>
            </button>
          )}
        </div>
        
        {/* Duration */}
        <div>
          <label className="block text-sm text-gray-300 mb-2">
            市场持续时间 <span className="text-red-400">*</span>
          </label>
          <div className="flex items-center space-x-4">
            <input
              type="range"
              min="1"
              max="365"
              value={duration}
              onChange={(e) => setDuration(Number(e.target.value))}
              className="flex-1"
            />
            <div className="w-24 text-center">
              <div className="text-2xl font-bold text-blue-400">{duration}</div>
              <div className="text-xs text-gray-400">天</div>
            </div>
          </div>
          <div className="flex justify-between text-xs text-gray-400 mt-2">
            <span>1天</span>
            <span>365天</span>
          </div>
        </div>
        
        {/* Creator Fee */}
        <div>
          <label className="block text-sm text-gray-300 mb-2">
            创建者费用
            <span className="text-gray-500 ml-2">(从奖池中抽取)</span>
          </label>
          <div className="flex items-center space-x-4">
            <input
              type="range"
              min="0"
              max="10"
              step="0.5"
              value={creatorFee}
              onChange={(e) => setCreatorFee(Number(e.target.value))}
              className="flex-1"
            />
            <div className="w-24 text-center">
              <div className="text-2xl font-bold text-purple-400">{creatorFee}%</div>
            </div>
          </div>
          <div className="flex justify-between text-xs text-gray-400 mt-2">
            <span>0%</span>
            <span>10%</span>
          </div>
        </div>
        
        {/* Summary */}
        <div className="bg-white/5 rounded-xl p-4 space-y-2">
          <div className="text-sm font-semibold text-gray-300 mb-3">市场摘要</div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-400">问题</span>
            <span className="font-semibold text-right max-w-xs truncate">
              {question || '未设置'}
            </span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-400">选项数量</span>
            <span className="font-semibold">
              {options.filter(opt => opt.trim()).length} 个
            </span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-400">持续时间</span>
            <span className="font-semibold">{duration} 天</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-400">平台费用</span>
            <span className="font-semibold">2%</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-400">创建者费用</span>
            <span className="font-semibold">{creatorFee}%</span>
          </div>
          <div className="border-t border-white/10 pt-2 flex justify-between">
            <span className="text-gray-300">总费用</span>
            <span className="font-bold text-lg text-blue-400">{2 + creatorFee}%</span>
          </div>
        </div>
        
        {/* Submit Button */}
        <button
          onClick={createMarket}
          disabled={!question.trim() || options.filter(opt => opt.trim()).length < 2}
          className="btn-primary w-full flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <PlusCircle className="w-5 h-5" />
          <span>创建市场</span>
        </button>
      </div>
      
      {/* Tips */}
      <div className="glass-card p-6">
        <h3 className="font-semibold mb-3">💡 创建提示</h3>
        <ul className="space-y-2 text-sm text-gray-300">
          <li>• 确保问题清晰明确，有明确的结果判定标准</li>
          <li>• 选项应该互斥且完整覆盖所有可能性</li>
          <li>• 合理设置市场持续时间，太短可能参与度低，太长可能失去吸引力</li>
          <li>• 创建者费用会影响参与者的积极性，建议设置在1-3%</li>
          <li>• 市场创建后无法修改，请仔细检查所有信息</li>
        </ul>
      </div>
    </div>
  )
}
