'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { BookOpen, Users, MapPin, Shield, Sparkles, FileText, Lock, Moon, Leaf, Star } from 'lucide-react';

export default function HomePage() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <div className="min-h-screen bg-[var(--bg-primary)]">
      {/* Decorative floating elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-2 h-2 rounded-full bg-[var(--accent-primary)] opacity-40 animate-float" style={{ animationDelay: '0s' }} />
        <div className="absolute top-40 right-20 w-3 h-3 rounded-full bg-[var(--accent-primary)] opacity-30 animate-float" style={{ animationDelay: '1s' }} />
        <div className="absolute top-60 left-1/4 w-2 h-2 rounded-full bg-[var(--accent-primary)] opacity-20 animate-float" style={{ animationDelay: '2s' }} />
        <div className="absolute bottom-40 right-1/3 w-2 h-2 rounded-full bg-[var(--accent-primary)] opacity-30 animate-float" style={{ animationDelay: '0.5s' }} />
      </div>

      {/* Hero Section */}
      <header className="relative overflow-hidden">
        {/* Gradient overlay */}
        <div className="absolute inset-0 hero-gradient opacity-50" />
        
        <nav className="relative z-10 flex items-center justify-between px-6 py-5 lg:px-12">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-[var(--accent-primary)] flex items-center justify-center shadow-lg">
              <BookOpen className="h-5 w-5 text-white" />
            </div>
            <span className="font-serif text-2xl font-semibold text-[var(--text-primary)]">LoreVault</span>
          </div>
          <div className="flex items-center gap-4">
            <Link 
              href="/login" 
              className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors px-4 py-2"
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
        
        <div className={`relative z-10 px-6 py-20 lg:px-12 lg:py-28 text-center ${mounted ? 'animate-fade-in-up' : 'opacity-0'}`}>
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[var(--accent-glow)] text-[var(--accent-primary)] text-sm font-medium mb-6">
            <Sparkles className="h-4 w-4" />
            Private Worldbuilding for Creators
          </div>
          
          <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-semibold text-[var(--text-primary)] mb-6 max-w-4xl mx-auto leading-tight">
            Your Personal
            <span className="text-[var(--accent-primary)]"> World Bible</span>
          </h1>
          
          <p className="text-xl lg:text-2xl text-[var(--text-secondary)] max-w-2xl mx-auto mb-10 leading-relaxed">
            Characters, locations, factions, timelines — with AI to fill gaps and keep everything consistent.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link 
              href="/signup" 
              className="btn btn-primary text-lg px-8 py-3.5 magic-glow"
            >
              <Sparkles className="h-5 w-5" />
              Start Building Your World
            </Link>
            <Link 
              href="/login" 
              className="btn btn-secondary text-lg px-8 py-3.5"
            >
              I Already Have an Account
            </Link>
          </div>
        </div>

        {/* Decorative divider */}
        <div className="ornate-divider max-w-md mx-auto">
          <span>❧</span>
        </div>
      </header>

      {/* Features Section */}
      <section className="px-6 py-20 lg:px-12">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="font-serif text-3xl lg:text-4xl font-semibold text-[var(--text-primary)] mb-4">
              Everything Your World Needs
            </h2>
            <p className="text-lg text-[var(--text-muted)] max-w-2xl mx-auto">
              From the smallest trinket to sprawling empires, LoreVault helps you organize and enrich every detail.
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Feature: Entities */}
            <div className={`card p-6 card-hover ${mounted ? 'animate-fade-in-up delay-1' : 'opacity-0'}`}>
              <div className="w-12 h-12 rounded-xl bg-[var(--entity-character)] flex items-center justify-center mb-4 shadow-md">
                <Users className="h-6 w-6 text-white" />
              </div>
              <h3 className="font-serif text-xl font-semibold mb-2 text-[var(--text-primary)]">Rich Entities</h3>
              <p className="text-[var(--text-muted)]">
                Create characters, locations, factions, and items with detailed attributes, secrets, and relationships.
              </p>
            </div>
            
            {/* Feature: AI Expand */}
            <div className={`card p-6 card-hover card-glow ${mounted ? 'animate-fade-in-up delay-2' : 'opacity-0'}`}>
              <div className="w-12 h-12 rounded-xl bg-[var(--accent-primary)] flex items-center justify-center mb-4 shadow-md">
                <Sparkles className="h-6 w-6 text-white" />
              </div>
              <h3 className="font-serif text-xl font-semibold mb-2 text-[var(--text-primary)]">AI Expand</h3>
              <p className="text-[var(--text-muted)]">
                Let AI enrich your entities with evocative descriptions, plot hooks, and hidden secrets.
              </p>
            </div>
            
            {/* Feature: Relationships */}
            <div className={`card p-6 card-hover ${mounted ? 'animate-fade-in-up delay-3' : 'opacity-0'}`}>
              <div className="w-12 h-12 rounded-xl bg-[var(--entity-faction)] flex items-center justify-center mb-4 shadow-md">
                <Shield className="h-6 w-6 text-white" />
              </div>
              <h3 className="font-serif text-xl font-semibold mb-2 text-[var(--text-primary)]">Relationships</h3>
              <p className="text-[var(--text-muted)]">
                Link entities together with labeled connections like &ldquo;mentor of&rdquo; or &ldquo;located in.&rdquo;
              </p>
            </div>
            
            {/* Feature: Timeline */}
            <div className={`card p-6 card-hover ${mounted ? 'animate-fade-in-up delay-4' : 'opacity-0'}`}>
              <div className="w-12 h-12 rounded-xl bg-[var(--entity-location)] flex items-center justify-center mb-4 shadow-md">
                <MapPin className="h-6 w-6 text-white" />
              </div>
              <h3 className="font-serif text-xl font-semibold mb-2 text-[var(--text-primary)]">Visual Timeline</h3>
              <p className="text-[var(--text-muted)]">
                Organize events chronologically and link them to the entities that shaped history.
              </p>
            </div>
            
            {/* Feature: Consistency */}
            <div className={`card p-6 card-hover ${mounted ? 'animate-fade-in-up delay-5' : 'opacity-0'}`}>
              <div className="w-12 h-12 rounded-xl bg-[var(--entity-character)] flex items-center justify-center mb-4 shadow-md">
                <BookOpen className="h-6 w-6 text-white" />
              </div>
              <h3 className="font-serif text-xl font-semibold mb-2 text-[var(--text-primary)]">Consistency Check</h3>
              <p className="text-[var(--text-muted)]">
                AI analyzes your world for plot holes, timeline conflicts, and opportunities to deepen lore.
              </p>
            </div>
            
            {/* Feature: Export */}
            <div className={`card p-6 card-hover ${mounted ? 'animate-fade-in-up delay-6' : 'opacity-0'}`}>
              <div className="w-12 h-12 rounded-xl bg-[var(--text-primary)] flex items-center justify-center mb-4 shadow-md">
                <FileText className="h-6 w-6 text-[var(--bg-primary)]" />
              </div>
              <h3 className="font-serif text-xl font-semibold mb-2 text-[var(--text-primary)]">Beautiful Export</h3>
              <p className="text-[var(--text-muted)]">
                Generate a polished World Bible document in Markdown, organized and ready to share.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Themes Preview */}
      <section className="px-6 py-20 lg:px-12 bg-[var(--bg-secondary)]">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="font-serif text-3xl lg:text-4xl font-semibold text-[var(--text-primary)] mb-4">
            Choose Your Aesthetic
          </h2>
          <p className="text-lg text-[var(--text-muted)] max-w-2xl mx-auto mb-12">
            Four beautiful themes to match your creative mood. Switch anytime.
          </p>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="card p-4 text-center">
              <div className="w-16 h-16 rounded-full mx-auto mb-3" style={{ background: 'linear-gradient(135deg, #faf6f0, #c9943a)' }} />
              <p className="font-medium text-[var(--text-primary)]">📜 Parchment</p>
              <p className="text-xs text-[var(--text-muted)]">Warm & Classic</p>
            </div>
            <div className="card p-4 text-center">
              <div className="w-16 h-16 rounded-full mx-auto mb-3" style={{ background: 'linear-gradient(135deg, #0f1219, #f0c674)' }} />
              <p className="font-medium text-[var(--text-primary)]">🌙 Midnight</p>
              <p className="text-xs text-[var(--text-muted)]">Dark & Starlit</p>
            </div>
            <div className="card p-4 text-center">
              <div className="w-16 h-16 rounded-full mx-auto mb-3" style={{ background: 'linear-gradient(135deg, #f0f4f1, #40916c)' }} />
              <p className="font-medium text-[var(--text-primary)]">🌿 Forest</p>
              <p className="text-xs text-[var(--text-muted)]">Earthy & Organic</p>
            </div>
            <div className="card p-4 text-center">
              <div className="w-16 h-16 rounded-full mx-auto mb-3" style={{ background: 'linear-gradient(135deg, #13111a, #b88fd4)' }} />
              <p className="font-medium text-[var(--text-primary)]">✨ Celestial</p>
              <p className="text-xs text-[var(--text-muted)]">Cosmic & Dreamy</p>
            </div>
          </div>
        </div>
      </section>

      {/* Privacy Section */}
      <section className="px-6 py-20 lg:px-12">
        <div className="max-w-4xl mx-auto text-center">
          <div className="w-20 h-20 rounded-2xl bg-[var(--text-primary)] flex items-center justify-center mx-auto mb-6 shadow-lg">
            <Lock className="h-10 w-10 text-[var(--accent-primary)]" />
          </div>
          <h2 className="font-serif text-3xl lg:text-4xl font-semibold text-[var(--text-primary)] mb-4">
            Your Worlds Stay Private
          </h2>
          <p className="text-lg text-[var(--text-muted)] max-w-2xl mx-auto">
            LoreVault is your personal creative sanctuary. Your worlds, characters, and secrets are visible only to you. 
            No public sharing, no marketplace — just you and your imagination.
          </p>
        </div>
      </section>

      {/* CTA Section */}
      <section className="px-6 py-20 lg:px-12 bg-[var(--bg-secondary)]">
        <div className="max-w-4xl mx-auto text-center">
          <div className="ornate-divider max-w-xs mx-auto mb-8">
            <span>✦</span>
          </div>
          <h2 className="font-serif text-3xl lg:text-4xl font-semibold text-[var(--text-primary)] mb-4">
            Ready to Build Your World?
          </h2>
          <p className="text-lg text-[var(--text-muted)] mb-8">
            Join writers, game masters, and worldbuilders who trust LoreVault with their creative visions.
          </p>
          <Link 
            href="/signup" 
            className="btn btn-primary text-lg px-8 py-3.5 magic-glow"
          >
            <Sparkles className="h-5 w-5" />
            Create Your First World
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="px-6 py-8 lg:px-12 border-t border-[var(--border-light)]">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-[var(--accent-primary)] flex items-center justify-center">
              <BookOpen className="h-4 w-4 text-white" />
            </div>
            <span className="font-serif text-lg font-semibold text-[var(--text-primary)]">LoreVault</span>
          </div>
          <p className="text-sm text-[var(--text-muted)]">
            © {new Date().getFullYear()} LoreVault. Crafted with ✨ for creators.
          </p>
        </div>
      </footer>
    </div>
  );
}
