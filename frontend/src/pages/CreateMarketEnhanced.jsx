import { useState } from 'react'
import { PlusCircle, X, Info, Sparkles, Copy, Zap } from 'lucide-react'
import { useContract } from '../hooks/useContract'
import { useWallet } from '../hooks/useWallet'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { 
  MARKET_CATEGORIES, 
  MARKET_TYPES, 
  POPULAR_TEMPLATES,
  TIME_DURATIONS,
  getCategoryById,
  getTypeById,
  getTemplatesByCategory
} from '../config/marketCategories'

export default function CreateMarketEnhanced() {
  const [step, setStep] = useState(1) // 1: Type & Category, 2: Details, 3: Review
  const [category, setCategory] = useState('crypto')
  const [marketType, setMarketType] = useState('binary')
  const [question, setQuestion] = useState('')
  const [options, setOptions] = useState(['Yes', 'No'])
  const [duration, setDuration] = useState(7)
  const [creatorFee, setCreatorFee] = useState(1)
  const [description, setDescription] = useState('')
  const [tags, setTags] = useState([])
  const [newTag, setNewTag] = useState('')
  
  const { predictionMarket } = useContract()
  const { account } = useWallet()
  const navigate = useNavigate()
  
  const selectedCategory = getCategoryById(category)
  const selectedType = getTypeById(marketType)
  const templates = getTemplatesByCategory(category)
  
  const handleTypeChange = (typeId) => {
    setMarketType(typeId)
    const type = getTypeById(typeId)
    if (type) {
      setOptions([...type.defaultOptions])
    }
  }
  
  const handleTemplateSelect = (template) => {
    setQuestion(template.question)
    setOptions([...template.options])
    setDuration(template.duration)
    setMarketType(template.type)
    setCategory(template.category)
    toast.success('Template loaded!')
  }
  
  const addOption = () => {
    if (options.length < selectedType.maxOptions) {
      setOptions([...options, ''])
    }
  }
  
  const removeOption = (index) => {
    if (options.length > selectedType.minOptions) {
      setOptions(options.filter((_, i) => i !== index))
    }
  }
  
  const updateOption = (index, value) => {
    const newOptions = [...options]
    newOptions[index] = value
    setOptions(newOptions)
  }
  
  const addTag = () => {
    if (newTag.trim() && !tags.includes(newTag.trim()) && tags.length < 5) {
      setTags([...tags, newTag.trim()])
      setNewTag('')
    }
  }
  
  const removeTag = (tag) => {
    setTags(tags.filter(t => t !== tag))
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
    if (validOptions.length < selectedType.minOptions) {
      toast.error(`At least ${selectedType.minOptions} options are required`)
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
      toast.success('Market created successfully! 🎉')
      
      navigate('/markets')
    } catch (error) {
      console.error('Failed to create market:', error)
      toast.error('Failed to create market')
    }
  }
  
  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-5xl font-bold mb-4">
          <span className="gradient-text">
            Create Prediction Market
          </span>
        </h1>
        <p className="text-gray-400 text-lg">
          Build your prediction market in 3 easy steps
        </p>
      </div>
      
      {/* Progress Steps */}
      <div className="flex items-center justify-center space-x-4">
        {[
          { num: 1, label: 'Type & Category' },
          { num: 2, label: 'Market Details' },
          { num: 3, label: 'Review & Create' }
        ].map((s, i) => (
          <div key={s.num} className="flex items-center">
            <div className={`flex items-center space-x-3 ${step >= s.num ? 'opacity-100' : 'opacity-40'}`}>
              <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold transition-all ${
                step >= s.num 
                  ? 'bg-gradient-to-r from-blue-500 to-purple-500 text-white shadow-lg' 
                  : 'bg-white/10 text-gray-400'
              }`}>
                {s.num}
              </div>
              <span className="text-sm font-medium hidden sm:inline">{s.label}</span>
            </div>
            {i < 2 && (
              <div className={`w-12 h-0.5 mx-4 ${step > s.num ? 'bg-gradient-to-r from-blue-500 to-purple-500' : 'bg-white/10'}`} />
            )}
          </div>
        ))}
      </div>
      
      {/* Step 1: Type & Category */}
      {step === 1 && (
        <div className="space-y-8 animate-in fade-in duration-300">
          {/* Market Type Selection */}
          <div className="glass-card p-8">
            <h2 className="text-2xl font-bold mb-6 flex items-center space-x-2">
              <Sparkles className="w-6 h-6 text-yellow-400" />
              <span>Select Market Type</span>
            </h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
              {MARKET_TYPES.map((type) => (
                <button
                  key={type.id}
                  onClick={() => handleTypeChange(type.id)}
                  className={`p-6 rounded-2xl border-2 transition-all text-left ${
                    marketType === type.id
                      ? 'border-blue-500 bg-blue-500/20 shadow-lg shadow-blue-500/20'
                      : 'border-white/20 bg-white/5 hover:bg-white/10'
                  }`}
                >
                  <div className="text-4xl mb-3">{type.icon}</div>
                  <h3 className="font-bold text-lg mb-2">{type.name}</h3>
                  <p className="text-sm text-gray-400">{type.description}</p>
                  <div className="mt-3 text-xs text-gray-500">
                    {type.minOptions === type.maxOptions 
                      ? `${type.minOptions} options`
                      : `${type.minOptions}-${type.maxOptions} options`}
                  </div>
                </button>
              ))}
            </div>
          </div>
          
          {/* Category Selection */}
          <div className="glass-card p-8">
            <h2 className="text-2xl font-bold mb-6">Select Category</h2>
            <div className="grid md:grid-cols-3 lg:grid-cols-3 gap-4">
              {MARKET_CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setCategory(cat.id)}
                  className={`p-6 rounded-2xl border-2 transition-all text-left group ${
                    category === cat.id
                      ? 'border-purple-500 bg-purple-500/20 shadow-lg shadow-purple-500/20'
                      : 'border-white/20 bg-white/5 hover:bg-white/10'
                  }`}
                >
                  <div className="text-4xl mb-3">{cat.icon}</div>
                  <h3 className="font-bold text-lg mb-2">{cat.name}</h3>
                  <p className="text-sm text-gray-400">{cat.description}</p>
                </button>
              ))}
            </div>
          </div>
          
          {/* Templates */}
          {templates.length > 0 && (
            <div className="glass-card p-8">
              <h2 className="text-2xl font-bold mb-6 flex items-center space-x-2">
                <Zap className="w-6 h-6 text-yellow-400" />
                <span>Quick Start Templates</span>
              </h2>
              <div className="space-y-3">
                {templates.map((template, index) => (
                  <button
                    key={index}
                    onClick={() => handleTemplateSelect(template)}
                    className="w-full p-4 rounded-xl border border-white/20 bg-white/5 hover:bg-white/10 transition-all text-left group"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="font-semibold text-white group-hover:text-blue-400 transition-colors">
                          {template.question}
                        </div>
                        <div className="text-sm text-gray-400 mt-1">
                          {template.options.join(' • ')}
                        </div>
                      </div>
                      <Copy className="w-5 h-5 text-gray-400 group-hover:text-blue-400 transition-colors" />
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
          
          <button
            onClick={() => setStep(2)}
            className="btn-primary w-full text-lg py-4"
          >
            Continue to Details →
          </button>
        </div>
      )}
      
      {/* Step 2: Market Details */}
      {step === 2 && (
        <div className="space-y-8 animate-in fade-in duration-300">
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
            
            {/* Description */}
            <div>
              <label className="block text-sm font-semibold text-gray-300 mb-3 uppercase tracking-wide">
                Description (Optional)
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Add more context about this prediction market..."
                className="input-field w-full min-h-[100px]"
                maxLength={500}
              />
              <div className="text-xs text-gray-500 mt-2 text-right">
                {description.length}/500
              </div>
            </div>
            
            {/* Options */}
            <div>
              <label className="block text-sm font-semibold text-gray-300 mb-3 uppercase tracking-wide">
                Options <span className="text-red-400">*</span>
                <span className="text-gray-500 ml-2 normal-case">
                  ({selectedType.minOptions}-{selectedType.maxOptions} options)
                </span>
              </label>
              <div className="space-y-3">
                {options.map((option, index) => (
                  <div key={index} className="flex items-center space-x-3">
                    <div className={`flex-shrink-0 w-8 h-8 bg-gradient-to-br ${selectedCategory.color} rounded-lg flex items-center justify-center font-bold text-sm shadow-lg`}>
                      {index + 1}
                    </div>
                    <input
                      type="text"
                      value={option}
                      onChange={(e) => updateOption(index, e.target.value)}
                      placeholder={`Option ${index + 1}`}
                      className="input-field flex-1"
                    />
                    {options.length > selectedType.minOptions && (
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
              
              {options.length < selectedType.maxOptions && (
                <button
                  onClick={addOption}
                  className="mt-4 btn-secondary w-full flex items-center justify-center space-x-2"
                >
                  <PlusCircle className="w-5 h-5" />
                  <span>Add Option</span>
                </button>
              )}
            </div>
            
            {/* Tags */}
            <div>
              <label className="block text-sm font-semibold text-gray-300 mb-3 uppercase tracking-wide">
                Tags (Optional)
                <span className="text-gray-500 ml-2 normal-case">(Max 5)</span>
              </label>
              <div className="flex items-center space-x-2 mb-3">
                <input
                  type="text"
                  value={newTag}
                  onChange={(e) => setNewTag(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && addTag()}
                  placeholder="Add a tag..."
                  className="input-field flex-1"
                  maxLength={20}
                />
                <button
                  onClick={addTag}
                  disabled={tags.length >= 5}
                  className="btn-secondary px-6 disabled:opacity-50"
                >
                  Add
                </button>
              </div>
              {tags.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {tags.map((tag) => (
                    <span
                      key={tag}
                      className="px-3 py-1.5 bg-blue-500/20 text-blue-400 rounded-lg text-sm font-medium flex items-center space-x-2 border border-blue-500/30"
                    >
                      <span>{tag}</span>
                      <button onClick={() => removeTag(tag)} className="hover:text-blue-300">
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>
            
            {/* Duration */}
            <div>
              <label className="block text-sm font-semibold text-gray-300 mb-3 uppercase tracking-wide">
                Market Duration <span className="text-red-400">*</span>
              </label>
              <div className="grid grid-cols-4 gap-3 mb-4">
                {TIME_DURATIONS.map((d) => (
                  <button
                    key={d.value}
                    onClick={() => setDuration(d.value)}
                    className={`p-3 rounded-xl border-2 transition-all font-medium ${
                      duration === d.value
                        ? 'border-blue-500 bg-blue-500/20 text-white'
                        : 'border-white/20 bg-white/5 hover:bg-white/10 text-gray-300'
                    }`}
                  >
                    {d.label}
                  </button>
                ))}
              </div>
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
            </div>
          </div>
          
          <div className="flex space-x-4">
            <button
              onClick={() => setStep(1)}
              className="btn-secondary flex-1 text-lg py-4"
            >
              ← Back
            </button>
            <button
              onClick={() => setStep(3)}
              disabled={!question.trim() || options.filter(o => o.trim()).length < selectedType.minOptions}
              className="btn-primary flex-1 text-lg py-4 disabled:opacity-50"
            >
              Review & Create →
            </button>
          </div>
        </div>
      )}
      
      {/* Step 3: Review */}
      {step === 3 && (
        <div className="space-y-8 animate-in fade-in duration-300">
          <div className="glass-card p-10">
            <h2 className="text-3xl font-bold mb-8 gradient-text">Review Your Market</h2>
            
            <div className="space-y-6">
              {/* Category & Type */}
              <div className="flex items-center space-x-4 pb-6 border-b border-white/10">
                <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${selectedCategory.color} flex items-center justify-center text-3xl shadow-lg`}>
                  {selectedCategory.icon}
                </div>
                <div>
                  <div className="text-sm text-gray-400 uppercase tracking-wide">Category & Type</div>
                  <div className="font-bold text-xl">{selectedCategory.name} • {selectedType.name}</div>
                </div>
              </div>
              
              {/* Question */}
              <div>
                <div className="text-sm text-gray-400 uppercase tracking-wide mb-2">Question</div>
                <div className="text-2xl font-bold text-white">{question}</div>
              </div>
              
              {/* Description */}
              {description && (
                <div>
                  <div className="text-sm text-gray-400 uppercase tracking-wide mb-2">Description</div>
                  <div className="text-gray-300">{description}</div>
                </div>
              )}
              
              {/* Options */}
              <div>
                <div className="text-sm text-gray-400 uppercase tracking-wide mb-3">Options</div>
                <div className="grid md:grid-cols-2 gap-3">
                  {options.filter(o => o.trim()).map((option, index) => (
                    <div key={index} className="p-4 bg-white/5 rounded-xl border border-white/10 flex items-center space-x-3">
                      <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${selectedCategory.color} flex items-center justify-center font-bold text-sm`}>
                        {index + 1}
                      </div>
                      <span className="font-medium">{option}</span>
                    </div>
                  ))}
                </div>
              </div>
              
              {/* Tags */}
              {tags.length > 0 && (
                <div>
                  <div className="text-sm text-gray-400 uppercase tracking-wide mb-3">Tags</div>
                  <div className="flex flex-wrap gap-2">
                    {tags.map((tag) => (
                      <span key={tag} className="px-3 py-1.5 bg-blue-500/20 text-blue-400 rounded-lg text-sm font-medium border border-blue-500/30">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}
              
              {/* Summary */}
              <div className="bg-gradient-to-r from-blue-500/10 to-purple-500/10 rounded-2xl p-6 border border-white/10">
                <div className="grid md:grid-cols-3 gap-6">
                  <div>
                    <div className="text-sm text-gray-400 mb-1">Duration</div>
                    <div className="text-2xl font-bold gradient-text">{duration} days</div>
                  </div>
                  <div>
                    <div className="text-sm text-gray-400 mb-1">Platform Fee</div>
                    <div className="text-2xl font-bold gradient-text">2%</div>
                  </div>
                  <div>
                    <div className="text-sm text-gray-400 mb-1">Creator Fee</div>
                    <div className="text-2xl font-bold gradient-text">{creatorFee}%</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          <div className="flex space-x-4">
            <button
              onClick={() => setStep(2)}
              className="btn-secondary flex-1 text-lg py-4"
            >
              ← Edit Details
            </button>
            <button
              onClick={createMarket}
              className="btn-primary flex-1 text-lg py-4 flex items-center justify-center space-x-2"
            >
              <PlusCircle className="w-6 h-6" />
              <span>Create Market</span>
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
