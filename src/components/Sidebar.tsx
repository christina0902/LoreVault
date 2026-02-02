'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { ThemeSwitcher } from './ThemeSwitcher';
import { 
  BookOpen, 
  Globe, 
  Users, 
  MapPin, 
  Shield, 
  Package,
  Clock,
  LogOut,
  ChevronRight,
  Settings,
  Sparkles
} from 'lucide-react';

interface SidebarProps {
  worldId?: string;
  worldName?: string;
}

export function Sidebar({ worldId, worldName }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push('/');
    router.refresh();
  };

  const isActive = (path: string) => pathname === path;
  const isActiveStartsWith = (path: string) => pathname.startsWith(path);

  return (
    <aside className="w-64 h-screen bg-[var(--bg-card)] border-r border-[var(--border-light)] flex flex-col fixed left-0 top-0 shadow-sm">
      {/* Logo */}
      <div className="p-5 border-b border-[var(--border-light)]">
        <Link href="/dashboard" className="flex items-center gap-2.5 group">
          <div className="w-9 h-9 rounded-lg bg-[var(--accent-primary)] flex items-center justify-center shadow-md group-hover:shadow-lg transition-shadow">
            <BookOpen className="h-5 w-5 text-white" />
          </div>
          <div>
            <span className="font-serif text-xl font-semibold text-[var(--text-primary)]">LoreVault</span>
            <Sparkles className="inline-block ml-1 h-3 w-3 text-[var(--accent-primary)] animate-sparkle" />
          </div>
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
        {/* Dashboard Link */}
        <Link
          href="/dashboard"
          className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all ${
            isActive('/dashboard')
              ? 'bg-[var(--accent-primary)] text-white shadow-md'
              : 'text-[var(--text-muted)] hover:bg-[var(--bg-secondary)] hover:text-[var(--text-primary)]'
          }`}
        >
          <Globe className="h-5 w-5" />
          All Worlds
        </Link>

        {/* World-specific navigation */}
        {worldId && worldName && (
          <>
            <div className="pt-5 pb-2">
              <p className="px-3 text-xs font-medium text-[var(--text-muted)] uppercase tracking-wider">
                Current World
              </p>
            </div>
            
            <Link
              href={`/worlds/${worldId}`}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all ${
                isActive(`/worlds/${worldId}`)
                  ? 'bg-[var(--accent-glow)] text-[var(--accent-primary)] font-medium'
                  : 'text-[var(--text-primary)] hover:bg-[var(--bg-secondary)]'
              }`}
            >
              <ChevronRight className="h-4 w-4 text-[var(--accent-primary)]" />
              <span className="truncate">{worldName}</span>
            </Link>

            <div className="pt-5 pb-2">
              <p className="px-3 text-xs font-medium text-[var(--text-muted)] uppercase tracking-wider">
                Entities
              </p>
            </div>

            <Link
              href={`/worlds/${worldId}/characters`}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all ${
                isActiveStartsWith(`/worlds/${worldId}/characters`)
                  ? 'bg-[var(--entity-character)] text-white shadow-md'
                  : 'text-[var(--text-muted)] hover:bg-[var(--bg-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Users className="h-5 w-5" />
              Characters
            </Link>

            <Link
              href={`/worlds/${worldId}/locations`}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all ${
                isActiveStartsWith(`/worlds/${worldId}/locations`)
                  ? 'bg-[var(--entity-location)] text-white shadow-md'
                  : 'text-[var(--text-muted)] hover:bg-[var(--bg-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              <MapPin className="h-5 w-5" />
              Locations
            </Link>

            <Link
              href={`/worlds/${worldId}/factions`}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all ${
                isActiveStartsWith(`/worlds/${worldId}/factions`)
                  ? 'bg-[var(--entity-faction)] text-white shadow-md'
                  : 'text-[var(--text-muted)] hover:bg-[var(--bg-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Shield className="h-5 w-5" />
              Factions
            </Link>

            <Link
              href={`/worlds/${worldId}/items`}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all ${
                isActiveStartsWith(`/worlds/${worldId}/items`)
                  ? 'bg-[var(--entity-item)] text-white shadow-md'
                  : 'text-[var(--text-muted)] hover:bg-[var(--bg-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Package className="h-5 w-5" />
              Items
            </Link>

            <div className="pt-5 pb-2">
              <p className="px-3 text-xs font-medium text-[var(--text-muted)] uppercase tracking-wider">
                History
              </p>
            </div>

            <Link
              href={`/worlds/${worldId}/timeline`}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all ${
                isActiveStartsWith(`/worlds/${worldId}/timeline`)
                  ? 'bg-[var(--text-primary)] text-[var(--bg-primary)] shadow-md'
                  : 'text-[var(--text-muted)] hover:bg-[var(--bg-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Clock className="h-5 w-5" />
              Timeline
            </Link>

            <div className="pt-5 pb-2">
              <p className="px-3 text-xs font-medium text-[var(--text-muted)] uppercase tracking-wider">
                World Tools
              </p>
            </div>

            <Link
              href={`/worlds/${worldId}/settings`}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all ${
                isActiveStartsWith(`/worlds/${worldId}/settings`)
                  ? 'bg-[var(--bg-tertiary)] text-[var(--text-primary)]'
                  : 'text-[var(--text-muted)] hover:bg-[var(--bg-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Settings className="h-5 w-5" />
              World Settings
            </Link>
          </>
        )}
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-[var(--border-light)] space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs text-[var(--text-muted)]">Theme</span>
          <ThemeSwitcher />
        </div>
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-[var(--text-muted)] hover:bg-[var(--bg-secondary)] hover:text-[var(--text-primary)] w-full transition-all"
        >
          <LogOut className="h-5 w-5" />
          Sign Out
        </button>
      </div>
    </aside>
  );
}
