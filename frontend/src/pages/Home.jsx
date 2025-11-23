import { Link } from 'react-router-dom'
import { TrendingUp, ArrowLeftRight, Shield, Zap, Globe, Users } from 'lucide-react'

export default function Home() {
  const features = [
    {
      icon: TrendingUp,
      title: 'Decentralized Prediction Markets',
      description: 'Create and participate in prediction markets with smart contracts ensuring fairness and transparency'
    },
    {
      icon: ArrowLeftRight,
      title: 'Cross-Chain Asset Transfer',
      description: 'Securely transfer assets between different blockchain networks with ease'
    },
    {
      icon: Shield,
      title: 'Secure & Reliable',
      description: 'Audited smart contracts with multiple security mechanisms to protect your assets'
    },
    {
      icon: Zap,
      title: 'Instant Settlement',
      description: 'Automated market resolution and reward distribution with no waiting'
    },
    {
      icon: Globe,
      title: 'Multi-Chain Support',
      description: 'Support for multiple mainstream blockchain networks to expand your trading scope'
    },
    {
      icon: Users,
      title: 'Community Driven',
      description: 'A prediction market ecosystem created and managed by the community'
    }
  ]
  
  const stats = [
    { label: 'Total Volume', value: '$10K+', unit: 'USDC' },
    { label: 'Active Markets', value: '50+', unit: 'Markets' },
    { label: 'Total Users', value: '1,000+', unit: 'Users' },
    { label: 'Bridge Transfers', value: '500+', unit: 'Txs' }
  ]
  
  return (
    <div className="space-y-16">
      {/* Hero Section */}
      <section className="text-center space-y-8 py-20">
        <div className="inline-block">
          <div className="flex items-center justify-center space-x-2 mb-4">
            <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center animate-float">
              <TrendingUp className="w-10 h-10" />
            </div>
          </div>
        </div>
        
        <h1 className="text-6xl md:text-8xl font-bold leading-tight">
          <span className="gradient-text animate-gradient">
            Predict the Future
          </span>
          <br />
          <span className="text-white">Earn Rewards</span>
        </h1>
        
        <p className="text-xl md:text-2xl text-gray-300 max-w-3xl mx-auto leading-relaxed">
          Decentralized prediction markets on Arc blockchain
          <br />
          <span className="text-gray-400">with seamless cross-chain asset transfers</span>
        </p>
        
        <div className="flex flex-col sm:flex-row items-center justify-center gap-6 pt-4">
          <Link to="/markets" className="btn-primary w-full sm:w-auto text-lg px-10 py-4">
            Explore Markets
          </Link>
          <Link to="/create" className="btn-secondary w-full sm:w-auto text-lg px-10 py-4">
            Create Market
          </Link>
        </div>
      </section>
      
      {/* Stats Section */}
      <section className="glass-card p-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          {stats.map((stat, index) => (
            <div key={index} className="text-center">
              <div className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                {stat.value}
              </div>
              <div className="text-sm text-gray-400 mt-1">{stat.unit}</div>
              <div className="text-gray-300 mt-2">{stat.label}</div>
            </div>
          ))}
        </div>
      </section>
      
      {/* Features Section */}
      <section className="space-y-12">
        <h2 className="text-4xl md:text-5xl font-bold text-center">
          <span className="gradient-text">
            Platform Features
          </span>
        </h2>
        
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <div key={index} className="glass-card p-8 card-hover group">
              <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 group-hover:rotate-6 transition-all duration-300 shadow-lg">
                <feature.icon className="w-8 h-8" />
              </div>
              <h3 className="text-2xl font-bold mb-3 text-white">{feature.title}</h3>
              <p className="text-gray-400 leading-relaxed">{feature.description}</p>
            </div>
          ))}
        </div>
      </section>
      
      {/* CTA Section */}
      <section className="glass-card p-16 text-center space-y-8 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-500/10 to-purple-500/10 animate-pulse-slow"></div>
        <div className="relative z-10">
          <h2 className="text-4xl md:text-5xl font-bold mb-4">
            <span className="gradient-text">Ready to Get Started?</span>
          </h2>
          <p className="text-xl md:text-2xl text-gray-300 max-w-3xl mx-auto leading-relaxed">
            Connect your wallet and start participating in prediction markets or transfer assets cross-chain
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-6 pt-6">
            <Link to="/markets" className="btn-primary w-full sm:w-auto text-lg px-10 py-4">
              Start Predicting
            </Link>
            <Link to="/bridge" className="btn-secondary w-full sm:w-auto text-lg px-10 py-4">
              Bridge Assets
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
