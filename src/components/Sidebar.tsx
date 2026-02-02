'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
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
  Settings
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
    <aside className="w-64 h-screen bg-white border-r border-[var(--border)] flex flex-col fixed left-0 top-0">
      {/* Logo */}
      <div className="p-4 border-b border-[var(--border)]">
        <Link href="/dashboard" className="flex items-center gap-2">
          <BookOpen className="h-7 w-7 text-[var(--color-gold-dark)]" />
          <span className="font-display text-xl font-semibold">LoreVault</span>
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
        {/* Dashboard Link */}
        <Link
          href="/dashboard"
          className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${
            isActive('/dashboard')
              ? 'bg-[var(--color-gold-dark)] text-white'
              : 'text-[var(--color-ink-muted)] hover:bg-[var(--color-parchment-dark)] hover:text-[var(--color-ink)]'
          }`}
        >
          <Globe className="h-5 w-5" />
          All Worlds
        </Link>

        {/* World-specific navigation */}
        {worldId && worldName && (
          <>
            <div className="pt-4 pb-2">
              <p className="px-3 text-xs font-medium text-[var(--color-ink-muted)] uppercase tracking-wider">
                Current World
              </p>
            </div>
            
            <Link
              href={`/worlds/${worldId}`}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${
                isActive(`/worlds/${worldId}`)
                  ? 'bg-[var(--color-gold-dark)] text-white'
                  : 'text-[var(--color-ink)] hover:bg-[var(--color-parchment-dark)]'
              }`}
            >
              <ChevronRight className="h-4 w-4" />
              <span className="truncate font-medium">{worldName}</span>
            </Link>

            <div className="pt-4 pb-2">
              <p className="px-3 text-xs font-medium text-[var(--color-ink-muted)] uppercase tracking-wider">
                Entities
              </p>
            </div>

            <Link
              href={`/worlds/${worldId}/characters`}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${
                isActiveStartsWith(`/worlds/${worldId}/characters`)
                  ? 'bg-[var(--entity-character)] text-white'
                  : 'text-[var(--color-ink-muted)] hover:bg-[var(--color-parchment-dark)] hover:text-[var(--color-ink)]'
              }`}
            >
              <Users className="h-5 w-5" />
              Characters
            </Link>

            <Link
              href={`/worlds/${worldId}/locations`}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${
                isActiveStartsWith(`/worlds/${worldId}/locations`)
                  ? 'bg-[var(--entity-location)] text-white'
                  : 'text-[var(--color-ink-muted)] hover:bg-[var(--color-parchment-dark)] hover:text-[var(--color-ink)]'
              }`}
            >
              <MapPin className="h-5 w-5" />
              Locations
            </Link>

            <Link
              href={`/worlds/${worldId}/factions`}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${
                isActiveStartsWith(`/worlds/${worldId}/factions`)
                  ? 'bg-[var(--entity-faction)] text-white'
                  : 'text-[var(--color-ink-muted)] hover:bg-[var(--color-parchment-dark)] hover:text-[var(--color-ink)]'
              }`}
            >
              <Shield className="h-5 w-5" />
              Factions
            </Link>

            <Link
              href={`/worlds/${worldId}/items`}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${
                isActiveStartsWith(`/worlds/${worldId}/items`)
                  ? 'bg-[var(--entity-item)] text-white'
                  : 'text-[var(--color-ink-muted)] hover:bg-[var(--color-parchment-dark)] hover:text-[var(--color-ink)]'
              }`}
            >
              <Package className="h-5 w-5" />
              Items
            </Link>

            <div className="pt-4 pb-2">
              <p className="px-3 text-xs font-medium text-[var(--color-ink-muted)] uppercase tracking-wider">
                History
              </p>
            </div>

            <Link
              href={`/worlds/${worldId}/timeline`}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${
                isActiveStartsWith(`/worlds/${worldId}/timeline`)
                  ? 'bg-[var(--color-ink)] text-white'
                  : 'text-[var(--color-ink-muted)] hover:bg-[var(--color-parchment-dark)] hover:text-[var(--color-ink)]'
              }`}
            >
              <Clock className="h-5 w-5" />
              Timeline
            </Link>

            <div className="pt-4 pb-2">
              <p className="px-3 text-xs font-medium text-[var(--color-ink-muted)] uppercase tracking-wider">
                World Tools
              </p>
            </div>

            <Link
              href={`/worlds/${worldId}/settings`}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${
                isActiveStartsWith(`/worlds/${worldId}/settings`)
                  ? 'bg-[var(--color-ink-light)] text-white'
                  : 'text-[var(--color-ink-muted)] hover:bg-[var(--color-parchment-dark)] hover:text-[var(--color-ink)]'
              }`}
            >
              <Settings className="h-5 w-5" />
              World Settings
            </Link>
          </>
        )}
      </nav>

      {/* Logout */}
      <div className="p-4 border-t border-[var(--border)]">
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-[var(--color-ink-muted)] hover:bg-[var(--color-parchment-dark)] hover:text-[var(--color-ink)] w-full transition-colors"
        >
          <LogOut className="h-5 w-5" />
          Sign Out
        </button>
      </div>
    </aside>
  );
}
