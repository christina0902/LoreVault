import Link from 'next/link';
import { BookOpen, Users, MapPin, Shield, Sparkles, FileText, Lock } from 'lucide-react';

export default function HomePage() {
  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <header className="relative overflow-hidden">
        {/* Decorative background */}
        <div className="absolute inset-0 bg-gradient-to-br from-[var(--color-ink)] via-[var(--color-ink-light)] to-[var(--color-forest)]" />
        <div 
          className="absolute inset-0 opacity-10"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23c9a227' fill-opacity='0.4'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
          }}
        />
        
        <nav className="relative z-10 flex items-center justify-between px-6 py-4 lg:px-12">
          <div className="flex items-center gap-2">
            <BookOpen className="h-8 w-8 text-[var(--color-gold)]" />
            <span className="font-display text-2xl font-semibold text-white">LoreVault</span>
          </div>
          <div className="flex items-center gap-4">
            <Link 
              href="/login" 
              className="text-white/80 hover:text-white transition-colors px-4 py-2"
            >
              Sign In
            </Link>
            <Link 
              href="/signup" 
              className="btn btn-primary"
            >
              Get Started
            </Link>
          </div>
        </nav>
        
        <div className="relative z-10 px-6 py-24 lg:px-12 lg:py-32 text-center">
          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold text-white mb-6 max-w-4xl mx-auto leading-tight">
            Your Private World Bible
          </h1>
          <p className="text-xl lg:text-2xl text-white/80 max-w-2xl mx-auto mb-10 leading-relaxed">
            Characters, locations, factions, timelines — with AI to fill gaps and keep everything consistent.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link 
              href="/signup" 
              className="btn btn-primary text-lg px-8 py-3"
            >
              <Sparkles className="h-5 w-5" />
              Start Building Your World
            </Link>
            <Link 
              href="/login" 
              className="btn bg-white/10 text-white border border-white/20 hover:bg-white/20 text-lg px-8 py-3"
            >
              I Already Have an Account
            </Link>
          </div>
        </div>
        
        {/* Wave divider */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 120" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full">
            <path 
              d="M0 120L48 110C96 100 192 80 288 70C384 60 480 60 576 65C672 70 768 80 864 85C960 90 1056 90 1152 85C1248 80 1344 70 1392 65L1440 60V120H1392C1344 120 1248 120 1152 120C1056 120 960 120 864 120C768 120 672 120 576 120C480 120 384 120 288 120C192 120 96 120 48 120H0Z" 
              fill="var(--color-parchment)"
            />
          </svg>
        </div>
      </header>

      {/* Features Section */}
      <section className="px-6 py-20 lg:px-12">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="font-display text-3xl lg:text-4xl font-semibold text-[var(--color-ink)] mb-4">
              Everything Your World Needs
            </h2>
            <p className="text-lg text-[var(--color-ink-muted)] max-w-2xl mx-auto">
              From the smallest trinket to sprawling empires, LoreVault helps you organize and enrich every detail.
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {/* Feature: Entities */}
            <div className="bg-white rounded-xl p-6 shadow-sm card-hover animate-fade-in stagger-1 opacity-0">
              <div className="w-12 h-12 rounded-lg bg-[var(--entity-character)] flex items-center justify-center mb-4">
                <Users className="h-6 w-6 text-white" />
              </div>
              <h3 className="font-display text-xl font-semibold mb-2">Rich Entities</h3>
              <p className="text-[var(--color-ink-muted)]">
                Create characters, locations, factions, and items with detailed attributes, secrets, and relationships.
              </p>
            </div>
            
            {/* Feature: AI Expand */}
            <div className="bg-white rounded-xl p-6 shadow-sm card-hover animate-fade-in stagger-2 opacity-0">
              <div className="w-12 h-12 rounded-lg bg-[var(--color-gold-dark)] flex items-center justify-center mb-4">
                <Sparkles className="h-6 w-6 text-white" />
              </div>
              <h3 className="font-display text-xl font-semibold mb-2">AI Expand</h3>
              <p className="text-[var(--color-ink-muted)]">
                Let AI enrich your entities with evocative descriptions, plot hooks, and hidden secrets.
              </p>
            </div>
            
            {/* Feature: Relationships */}
            <div className="bg-white rounded-xl p-6 shadow-sm card-hover animate-fade-in stagger-3 opacity-0">
              <div className="w-12 h-12 rounded-lg bg-[var(--entity-faction)] flex items-center justify-center mb-4">
                <Shield className="h-6 w-6 text-white" />
              </div>
              <h3 className="font-display text-xl font-semibold mb-2">Relationships</h3>
              <p className="text-[var(--color-ink-muted)]">
                Link entities together with labeled connections like "mentor of" or "located in."
              </p>
            </div>
            
            {/* Feature: Timeline */}
            <div className="bg-white rounded-xl p-6 shadow-sm card-hover animate-fade-in stagger-4 opacity-0">
              <div className="w-12 h-12 rounded-lg bg-[var(--entity-location)] flex items-center justify-center mb-4">
                <MapPin className="h-6 w-6 text-white" />
              </div>
              <h3 className="font-display text-xl font-semibold mb-2">Visual Timeline</h3>
              <p className="text-[var(--color-ink-muted)]">
                Organize events chronologically and link them to the entities that shaped history.
              </p>
            </div>
            
            {/* Feature: Consistency */}
            <div className="bg-white rounded-xl p-6 shadow-sm card-hover animate-fade-in stagger-5 opacity-0">
              <div className="w-12 h-12 rounded-lg bg-[var(--color-crimson)] flex items-center justify-center mb-4">
                <BookOpen className="h-6 w-6 text-white" />
              </div>
              <h3 className="font-display text-xl font-semibold mb-2">Consistency Check</h3>
              <p className="text-[var(--color-ink-muted)]">
                AI analyzes your world for plot holes, timeline conflicts, and opportunities to deepen lore.
              </p>
            </div>
            
            {/* Feature: Export */}
            <div className="bg-white rounded-xl p-6 shadow-sm card-hover animate-fade-in stagger-5 opacity-0">
              <div className="w-12 h-12 rounded-lg bg-[var(--color-ink-light)] flex items-center justify-center mb-4">
                <FileText className="h-6 w-6 text-white" />
              </div>
              <h3 className="font-display text-xl font-semibold mb-2">Beautiful Export</h3>
              <p className="text-[var(--color-ink-muted)]">
                Generate a polished World Bible document in Markdown, organized and ready to share.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Privacy Section */}
      <section className="px-6 py-20 lg:px-12 bg-[var(--color-parchment-dark)]">
        <div className="max-w-4xl mx-auto text-center">
          <div className="w-16 h-16 rounded-full bg-[var(--color-ink)] flex items-center justify-center mx-auto mb-6">
            <Lock className="h-8 w-8 text-[var(--color-gold)]" />
          </div>
          <h2 className="font-display text-3xl lg:text-4xl font-semibold text-[var(--color-ink)] mb-4">
            Your Worlds Stay Private
          </h2>
          <p className="text-lg text-[var(--color-ink-muted)] max-w-2xl mx-auto">
            LoreVault is your personal creative sanctuary. Your worlds, characters, and secrets are visible only to you. 
            No public sharing, no marketplace — just you and your imagination.
          </p>
        </div>
      </section>

      {/* CTA Section */}
      <section className="px-6 py-20 lg:px-12">
        <div className="max-w-4xl mx-auto text-center">
          <div className="ornament" />
          <h2 className="font-display text-3xl lg:text-4xl font-semibold text-[var(--color-ink)] mb-4">
            Ready to Build Your World?
          </h2>
          <p className="text-lg text-[var(--color-ink-muted)] mb-8">
            Join writers, game masters, and worldbuilders who trust LoreVault with their creative visions.
          </p>
          <Link 
            href="/signup" 
            className="btn btn-primary text-lg px-8 py-3"
          >
            <Sparkles className="h-5 w-5" />
            Create Your First World
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="px-6 py-8 lg:px-12 border-t border-[var(--border)]">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <BookOpen className="h-5 w-5 text-[var(--color-gold-dark)]" />
            <span className="font-display text-lg font-semibold">LoreVault</span>
          </div>
          <p className="text-sm text-[var(--color-ink-muted)]">
            © {new Date().getFullYear()} LoreVault. Crafted for creators.
          </p>
        </div>
      </footer>
    </div>
  );
}
