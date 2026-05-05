import { useState } from 'react'
import { motion } from 'framer-motion'
import { Fuel, Shield, Zap, Coins, ArrowRight, Wallet, CheckCircle2 } from 'lucide-react'
import { Button } from '../components/ui/button'
import { Card } from '../components/ui/card'
import { Badge } from '../components/ui/badge'
import { PLANS, SUPPORTED_TOKENS } from '../lib/constants'
import { blink } from '../lib/blink'
import { toast } from 'sonner'

export function LandingPage({ onLogin }: { onLogin: () => void }) {
  const handleLogin = () => {
    blink.auth.login(window.location.href)
  }

  return (
    <div className="min-h-screen bg-background selection:bg-primary/30">
      {/* Navigation */}
      <nav className="fixed top-0 w-full z-50 glass border-b border-white/5 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
            <Fuel className="text-primary-foreground w-5 h-5" />
          </div>
          <span className="font-bold text-xl tracking-tight">GasHub</span>
        </div>
        <div className="flex items-center gap-4">
          <Button variant="ghost" className="text-muted-foreground hover:text-foreground" onClick={handleLogin}>
            Sign In
          </Button>
          <Button onClick={handleLogin} className="bg-primary text-primary-foreground hover:opacity-90 transition-opacity">
            Get Started
          </Button>
        </div>
      </nav>

      {/* Hero Section */}
      <header className="relative pt-32 pb-20 px-6 overflow-hidden">
        <div className="absolute inset-0 neo-blur pointer-events-none" />
        <div className="max-w-7xl mx-auto text-center relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <Badge variant="outline" className="mb-4 border-primary/50 text-primary px-3 py-1 bg-primary/5">
              v1.0 is now live
            </Badge>
            <h1 className="text-5xl md:text-7xl font-bold mb-6 tracking-tight text-glow">
              Fuel Your Web3 Apps <br />
              <span className="text-primary">Instantly.</span>
            </h1>
            <p className="text-muted-foreground text-lg md:text-xl max-w-2xl mx-auto mb-10 leading-relaxed">
              GasHub is the ultimate platform for managing API credits and gas. 
              Buy packages with 14+ cryptocurrencies, integrate in minutes, and scale your dApps effortlessly.
            </p>
            <div className="flex flex-col md:flex-row items-center justify-center gap-4">
              <Button size="lg" onClick={handleLogin} className="w-full md:w-auto px-8 h-14 text-lg">
                Start for Free <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
              <Button size="lg" variant="outline" className="w-full md:w-auto px-8 h-14 text-lg border-white/10 hover:bg-white/5">
                View Documentation
              </Button>
            </div>
          </motion.div>
        </div>
      </header>

      {/* Features Section */}
      <section className="py-24 px-6 bg-white/2">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <FeatureCard 
              icon={<Shield className="w-6 h-6 text-primary" />}
              title="Secure Payments"
              description="Direct MetaMask integration with smart contract verification for every transaction."
            />
            <FeatureCard 
              icon={<Coins className="w-6 h-6 text-primary" />}
              title="Multi-Token Support"
              description="Pay with ETH, MATIC, ARB, or stablecoins. Automatic conversion at market rates."
            />
            <FeatureCard 
              icon={<Zap className="w-6 h-6 text-primary" />}
              title="Instant Activation"
              description="Your credits are activated automatically as soon as the transaction is confirmed on-chain."
            />
          </div>
        </div>
      </section>

      {/* Pricing/Store Section */}
      <section className="py-24 px-6" id="pricing">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4">Transparent Pricing</h2>
            <p className="text-muted-foreground">Choose the plan that fits your growth.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {PLANS.map((plan) => (
              <PricingCard key={plan.id} plan={plan} onSelect={handleLogin} />
            ))}
          </div>
        </div>
      </section>

      {/* Supported Tokens Marquee-like section */}
      <section className="py-20 border-y border-white/5 overflow-hidden">
        <div className="flex flex-wrap items-center justify-center gap-8 md:gap-16 opacity-50 grayscale hover:grayscale-0 transition-all">
          {SUPPORTED_TOKENS.map(token => (
            <div key={token.id} className="flex items-center gap-2">
              <span className="text-2xl">{token.icon}</span>
              <span className="font-medium">{token.symbol}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-6 border-t border-white/5">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="flex items-center gap-2">
            <Fuel className="text-primary w-6 h-6" />
            <span className="font-bold">GasHub</span>
          </div>
          <p className="text-muted-foreground text-sm">
            © 2026 GasHub. All rights reserved. Built with Blink SDK.
          </p>
          <div className="flex items-center gap-6 text-sm text-muted-foreground">
            <a href="#" className="hover:text-primary transition-colors">Twitter</a>
            <a href="#" className="hover:text-primary transition-colors">GitHub</a>
            <a href="#" className="hover:text-primary transition-colors">Docs</a>
          </div>
        </div>
      </footer>
    </div>
  )
}

function FeatureCard({ icon, title, description }: { icon: React.ReactNode, title: string, description: string }) {
  return (
    <Card className="p-8 border-white/5 bg-white/2 hover:border-primary/30 transition-all hover:translate-y-[-4px]">
      <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-6">
        {icon}
      </div>
      <h3 className="text-xl font-bold mb-4">{title}</h3>
      <p className="text-muted-foreground leading-relaxed">{description}</p>
    </Card>
  )
}

function PricingCard({ plan, onSelect }: { plan: typeof PLANS[0], onSelect: () => void }) {
  return (
    <Card className={`p-8 border-white/5 relative flex flex-col h-full bg-card ${plan.recommended ? 'ring-2 ring-primary border-transparent' : ''}`}>
      {plan.recommended && (
        <Badge className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-primary text-primary-foreground font-bold px-4 py-1">
          MOST POPULAR
        </Badge>
      )}
      <div className="mb-8">
        <h3 className="text-2xl font-bold mb-2">{plan.name}</h3>
        <div className="flex items-baseline gap-1">
          <span className="text-4xl font-bold">${plan.priceUsd}</span>
          <span className="text-muted-foreground">/mo</span>
        </div>
      </div>
      <ul className="space-y-4 mb-8 flex-1">
        {plan.features.map((feature, i) => (
          <li key={i} className="flex items-center gap-3 text-sm text-muted-foreground">
            <CheckCircle2 className="w-5 h-5 text-primary shrink-0" />
            {feature}
          </li>
        ))}
      </ul>
      <Button 
        onClick={onSelect} 
        variant={plan.recommended ? 'default' : 'outline'} 
        className={`w-full h-12 text-lg font-bold ${!plan.recommended ? 'border-white/10 hover:bg-white/5' : ''}`}
      >
        {plan.priceUsd === 0 ? 'Get Started' : 'Upgrade Now'}
      </Button>
    </Card>
  )
}
