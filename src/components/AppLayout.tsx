import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import {
  LayoutDashboard, Users, GraduationCap, CalendarCheck, FileText,
  ClipboardList, BookOpen, BookMarked, Star, Megaphone, Settings,
  Menu, X, ChevronDown, LogOut, Search, ShieldCheck, Landmark, Droplets, FolderKanban, MessageSquare,
  UserRound, KeyRound
} from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel,
  DropdownMenuSeparator, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { PROFILE_UPDATED_EVENT } from '@/lib/profileEvents';

interface NavItem {
  label: string;
  icon: React.ElementType;
  path: string;
  children?: { label: string; path: string }[];
}

const navItems: NavItem[] = [
  { label: 'Dashboard', icon: LayoutDashboard, path: '/' },
  { label: 'Students', icon: Users, path: '/students',
    children: [
      { label: 'All Students', path: '/students' },
      { label: 'Promotions', path: '/student-promotions' },
      { label: 'Retention', path: '/student-retention' },
    ]
  },
  { label: 'Teachers', icon: GraduationCap, path: '/teachers' },
  { label: 'Attendance', icon: CalendarCheck, path: '/attendance',
    children: [
      { label: 'Students', path: '/attendance' },
      { label: 'Staff / Teachers', path: '/attendance/staff' },
      { label: 'Attendance Sheet', path: '/attendance/sheet' },
      { label: 'Staff Monthly Sheet', path: '/attendance/staff-sheet' },
    ]
  },
  { label: 'Daily Logs', icon: FileText, path: '/daily-logs' },
  { label: 'Lesson Plans', icon: BookOpen, path: '/lesson-plans' },
  {
    label: 'Assessments', icon: ClipboardList, path: '/assessments',
    children: [
      { label: 'Academic', path: '/assessments/academic' },
      { label: 'Nazra', path: '/assessments/nazra' },
      { label: 'Hifz / Surah', path: '/assessments/hifz' },
      { label: 'Seerat', path: '/assessments/seerat' },
      { label: 'Dua', path: '/assessments/dua' },
      { label: 'Hadees', path: '/assessments/hadees' },
      { label: 'Tarbiyah Masters', path: '/assessments/masters' },
    ]
  },
  { label: 'Book Reading', icon: BookOpen, path: '/book-reading' },
  { label: 'Reports', icon: BookMarked, path: '/reports' },
  { label: 'Announcements', icon: Megaphone, path: '/announcements' },
  { label: 'Center Activities', icon: Landmark, path: '/center-activities' },
  { label: 'RO Plant', icon: Droplets, path: '/ro-plant' },
  { label: 'Teacher Training', icon: GraduationCap, path: '/teacher-training' },
  { label: 'Project Learning', icon: FolderKanban, path: '/pbl' },
  { label: 'Admin', icon: ShieldCheck, path: '/admin' },
  { label: 'Feedback', icon: MessageSquare, path: '/feedback' },
  { label: 'Settings', icon: Settings, path: '/settings' },
];

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const { signOut, user } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [expandedItem, setExpandedItem] = useState<string | null>(null);
  const [displayName, setDisplayName] = useState<string>('');
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) { setDisplayName(''); return; }
    const metaName = (user.user_metadata as any)?.full_name;
    if (metaName) setDisplayName(metaName);
    supabase
      .from('profiles')
      .select('full_name')
      .eq('id', user.id)
      .maybeSingle()
      .then(({ data }) => {
        if (data?.full_name) setDisplayName(data.full_name);
        else if (!metaName) setDisplayName(user.email?.split('@')[0] ?? '');
      });
  }, [user]);

  // Keep the header name in sync when the user edits their profile.
  useEffect(() => {
    const onUpdate = (e: Event) => {
      const name = (e as CustomEvent<{ full_name?: string }>).detail?.full_name;
      if (name) setDisplayName(name);
    };
    window.addEventListener(PROFILE_UPDATED_EVENT, onUpdate);
    return () => window.removeEventListener(PROFILE_UPDATED_EVENT, onUpdate);
  }, []);

  const email = user?.email ?? '';
  const username = email.endsWith('@hidayah.local') ? email.split('@')[0] : email;
  const initials = (displayName || username || 'U').split(' ').filter(Boolean).map(n => n[0]).slice(0, 2).join('').toUpperCase();

  const handleSignOut = async () => {
    await signOut();
    navigate('/login');
  };

  const isActive = (path: string) => location.pathname === path || location.pathname.startsWith(path + '/');

  return (
    <div className="min-h-screen flex bg-background">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-foreground/30 backdrop-blur-sm z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:sticky top-0 left-0 h-screen w-[270px] gradient-sidebar z-50 flex flex-col transition-transform duration-300 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Logo */}
        <div className="p-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg gradient-accent flex items-center justify-center">
              <Star className="w-5 h-5 text-accent-foreground" />
            </div>
            <div>
              <h1 className="text-sm font-bold text-sidebar-foreground tracking-wide">Hidayah Academy</h1>
              <p className="text-[10px] text-sidebar-foreground/60 uppercase tracking-widest">Education & Welfare</p>
            </div>
          </div>
          <button onClick={() => setSidebarOpen(false)} className="lg:hidden text-sidebar-foreground/70">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto px-3 py-2 space-y-0.5">
          {navItems.map((item) => (
            <div key={item.path}>
              {item.children ? (
                <>
                  <button
                    onClick={() => setExpandedItem(expandedItem === item.label ? null : item.label)}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                      isActive(item.path)
                        ? 'bg-sidebar-accent text-sidebar-accent-foreground'
                        : 'text-sidebar-foreground/70 hover:text-sidebar-foreground hover:bg-sidebar-accent/50'
                    }`}
                  >
                    <item.icon className="w-[18px] h-[18px]" />
                    <span className="flex-1 text-left">{item.label}</span>
                    <ChevronDown className={`w-4 h-4 transition-transform ${expandedItem === item.label ? 'rotate-180' : ''}`} />
                  </button>
                  {expandedItem === item.label && (
                    <div className="ml-9 mt-1 space-y-0.5">
                      {item.children.map((child) => (
                        <Link
                          key={child.path}
                          to={child.path}
                          onClick={() => setSidebarOpen(false)}
                          className={`block px-3 py-2 rounded-md text-sm transition-colors ${
                            location.pathname === child.path
                              ? 'text-sidebar-primary font-semibold'
                              : 'text-sidebar-foreground/60 hover:text-sidebar-foreground'
                          }`}
                        >
                          {child.label}
                        </Link>
                      ))}
                    </div>
                  )}
                </>
              ) : (
                <Link
                  to={item.path}
                  onClick={() => setSidebarOpen(false)}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    isActive(item.path) && item.path !== '/' ? 'bg-sidebar-accent text-sidebar-accent-foreground' :
                    item.path === '/' && location.pathname === '/' ? 'bg-sidebar-accent text-sidebar-accent-foreground' :
                    'text-sidebar-foreground/70 hover:text-sidebar-foreground hover:bg-sidebar-accent/50'
                  }`}
                >
                  <item.icon className="w-[18px] h-[18px]" />
                  <span>{item.label}</span>
                </Link>
              )}
            </div>
          ))}
        </nav>

        {/* Bottom */}
        <div className="p-4 border-t border-sidebar-border">
          <button onClick={handleSignOut} className="flex items-center gap-3 text-sm text-sidebar-foreground/60 hover:text-sidebar-foreground transition-colors w-full px-3 py-2">
            <LogOut className="w-[18px] h-[18px]" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col min-h-screen min-w-0">
        {/* Top bar */}
        <header className="sticky top-0 z-30 bg-background/80 backdrop-blur-md border-b border-border h-14 flex items-center px-4 gap-3">
          <button
            onClick={() => setSidebarOpen(true)}
            className="lg:hidden p-2 -ml-2 text-muted-foreground hover:text-foreground"
          >
            <Menu className="w-5 h-5" />
          </button>
          <div className="flex-1 max-w-md">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search students, teachers..."
                className="pl-9 h-9 bg-muted/50 border-0 text-sm"
              />
            </div>
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                className="flex items-center gap-2 ml-auto rounded-full sm:rounded-lg sm:pl-2 sm:pr-1 py-1 hover:bg-muted/70 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                aria-label="Account menu"
              >
                {displayName && (
                  <span className="hidden sm:inline text-sm font-medium text-foreground truncate max-w-[160px]">
                    {displayName}
                  </span>
                )}
                <span className="w-8 h-8 rounded-full gradient-primary flex items-center justify-center text-xs font-bold text-primary-foreground shrink-0">
                  {initials}
                </span>
                <ChevronDown className="hidden sm:block w-4 h-4 text-muted-foreground" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-60">
              <DropdownMenuLabel className="font-normal">
                <p className="text-sm font-semibold truncate">{displayName || username}</p>
                <p className="text-xs text-muted-foreground truncate">@{username}</p>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onSelect={() => navigate('/profile')} className="gap-2 cursor-pointer">
                <UserRound className="w-4 h-4" /> My Profile
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={() => navigate('/profile#password')} className="gap-2 cursor-pointer">
                <KeyRound className="w-4 h-4" /> Change Password
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onSelect={handleSignOut} className="gap-2 cursor-pointer text-destructive focus:text-destructive">
                <LogOut className="w-4 h-4" /> Sign Out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </header>

        {/* Content */}
        <main className="flex-1 p-4 md:p-6 overflow-x-hidden">
          {children}
        </main>
      </div>
    </div>
  );
}
