import { useState } from 'react'
import { PlusCircle, X, Info } from 'lucide-react'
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
      toast.error('Please connect your wallet first')
      return
    }
    
    if (!question.trim()) {
      toast.error('Please enter a prediction question')
      return
    }
    
    const validOptions = options.filter(opt => opt.trim())
    if (validOptions.length < 2) {
      toast.error('At least 2 options are required')
      return
    }
    
    try {
      const durationInSeconds = duration * 24 * 60 * 60
      const creatorFeeInBasisPoints = creatorFee * 100
      
      const loadingToast = toast.loading('Creating market...')
      
      const tx = await predictionMarket.createMarket(
        question,
        validOptions,
        durationInSeconds,
        creatorFeeInBasisPoints
      )
      
      await tx.wait()
      toast.dismiss(loadingToast)
      toast.success('Market created successfully!')
      
      navigate('/markets')
    } catch (error) {
      console.error('Failed to create market:', error)
      toast.error('Failed to create market')
    }
  }
  
  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="text-center">
        <h1 className="text-5xl font-bold mb-4">
          <span className="gradient-text">
            Create Prediction Market
          </span>
        </h1>
        <p className="text-gray-400 text-lg">
          Create your own prediction market and let the community participate
        </p>
      </div>
      
      <div className="glass-card p-10 space-y-8">
        {/* Question */}
        <div>
          <label className="block text-sm font-semibold text-gray-300 mb-3 uppercase tracking-wide">
            Prediction Question <span className="text-red-400">*</span>
          </label>
          <input
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="e.g., Will Bitcoin price exceed $100,000 in 2024?"
            className="input-field w-full text-lg"
            maxLength={200}
          />
          <div className="text-xs text-gray-500 mt-2 text-right">
            {question.length}/200
          </div>
        </div>
        
        {/* Options */}
        <div>
          <label className="block text-sm font-semibold text-gray-300 mb-3 uppercase tracking-wide">
            Options <span className="text-red-400">*</span>
            <span className="text-gray-500 ml-2 normal-case">(2-10 options)</span>
          </label>
          <div className="space-y-3">
            {options.map((option, index) => (
              <div key={index} className="flex items-center space-x-3">
                <div className="flex-shrink-0 w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center font-bold text-sm">
                  {index + 1}
                </div>
                <input
                  type="text"
                  value={option}
                  onChange={(e) => updateOption(index, e.target.value)}
                  placeholder={`Option ${index + 1}`}
                  className="input-field flex-1"
                />
                {options.length > 2 && (
                  <button
                    onClick={() => removeOption(index)}
                    className="w-10 h-10 bg-red-500/20 hover:bg-red-500/30 rounded-lg flex items-center justify-center transition-all border border-red-500/30"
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
              className="mt-4 btn-secondary w-full flex items-center justify-center space-x-2"
            >
              <PlusCircle className="w-5 h-5" />
              <span>Add Option</span>
            </button>
          )}
        </div>
        
        {/* Duration */}
        <div>
          <label className="block text-sm font-semibold text-gray-300 mb-3 uppercase tracking-wide">
            Market Duration <span className="text-red-400">*</span>
          </label>
          <div className="flex items-center space-x-6">
            <input
              type="range"
              min="1"
              max="365"
              value={duration}
              onChange={(e) => setDuration(Number(e.target.value))}
              className="flex-1 h-2 bg-white/10 rounded-lg appearance-none cursor-pointer accent-blue-500"
            />
            <div className="w-32 text-center bg-white/5 rounded-xl p-4 border border-white/10">
              <div className="text-3xl font-bold gradient-text">{duration}</div>
              <div className="text-xs text-gray-400 mt-1 uppercase tracking-wide">Days</div>
            </div>
          </div>
          <div className="flex justify-between text-xs text-gray-500 mt-3">
            <span>1 day</span>
            <span>365 days</span>
          </div>
        </div>
        
        {/* Creator Fee */}
        <div>
          <label className="block text-sm font-semibold text-gray-300 mb-3 uppercase tracking-wide">
            Creator Fee
            <span className="text-gray-500 ml-2 normal-case">(from prize pool)</span>
          </label>
          <div className="flex items-center space-x-6">
            <input
              type="range"
              min="0"
              max="10"
              step="0.5"
              value={creatorFee}
              onChange={(e) => setCreatorFee(Number(e.target.value))}
              className="flex-1 h-2 bg-white/10 rounded-lg appearance-none cursor-pointer accent-purple-500"
            />
            <div className="w-32 text-center bg-white/5 rounded-xl p-4 border border-white/10">
              <div className="text-3xl font-bold gradient-text">{creatorFee}%</div>
            </div>
          </div>
          <div className="flex justify-between text-xs text-gray-500 mt-3">
            <span>0%</span>
            <span>10%</span>
          </div>
        </div>
        
        {/* Summary */}
        <div className="bg-gradient-to-r from-blue-500/10 to-purple-500/10 rounded-2xl p-6 border border-white/10">
          <div className="text-sm font-bold text-gray-300 mb-4 uppercase tracking-wide flex items-center space-x-2">
            <Info className="w-4 h-4" />
            <span>Market Summary</span>
          </div>
          <div className="space-y-3">
            <div className="flex justify-between text-sm">
              <span className="text-gray-400">Question</span>
              <span className="font-semibold text-right max-w-xs truncate text-white">
                {question || 'Not set'}
              </span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-400">Number of Options</span>
              <span className="font-semibold text-white">
                {options.filter(opt => opt.trim()).length} options
              </span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-400">Duration</span>
              <span className="font-semibold text-white">{duration} days</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-400">Platform Fee</span>
              <span className="font-semibold text-white">2%</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-400">Creator Fee</span>
              <span className="font-semibold text-white">{creatorFee}%</span>
            </div>
            <div className="border-t border-white/10 pt-3 flex justify-between">
              <span className="text-gray-300 font-semibold">Total Fees</span>
              <span className="font-bold text-xl gradient-text">{2 + creatorFee}%</span>
            </div>
          </div>
        </div>
        
        {/* Submit Button */}
        <button
          onClick={createMarket}
          disabled={!question.trim() || options.filter(opt => opt.trim()).length < 2}
          className="btn-primary w-full flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed text-lg py-4"
        >
          <PlusCircle className="w-6 h-6" />
          <span>Create Market</span>
        </button>
      </div>
      
      {/* Tips */}
      <div className="glass-card p-8">
        <h3 className="font-bold text-xl mb-4 gradient-text">💡 Creation Tips</h3>
        <ul className="space-y-3 text-gray-300">
          <li className="flex items-start space-x-2">
            <span className="text-blue-400 font-bold">•</span>
            <span>Ensure the question is clear and has definite outcome criteria</span>
          </li>
          <li className="flex items-start space-x-2">
            <span className="text-blue-400 font-bold">•</span>
            <span>Options should be mutually exclusive and cover all possibilities</span>
          </li>
          <li className="flex items-start space-x-2">
            <span className="text-blue-400 font-bold">•</span>
            <span>Set reasonable duration - too short may have low participation, too long may lose appeal</span>
          </li>
          <li className="flex items-start space-x-2">
            <span className="text-blue-400 font-bold">•</span>
            <span>Creator fee affects participant enthusiasm, recommended 1-3%</span>
          </li>
          <li className="flex items-start space-x-2">
            <span className="text-blue-400 font-bold">•</span>
            <span>Market cannot be modified after creation, please check all information carefully</span>
          </li>
        </ul>
      </div>
    </div>
  )
}
