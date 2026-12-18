import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Eye, EyeOff, KeyRound, Loader2, Save, UserRound } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { PROFILE_UPDATED_EVENT } from '@/lib/profileEvents';


const MIN_PASSWORD = 8;

const roleLabel = (r: string) => r.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());

function PasswordField({ id, label, value, onChange, autoComplete }: {
  id: string; label: string; value: string; onChange: (v: string) => void; autoComplete: string;
}) {
  const [show, setShow] = useState(false);
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      <div className="relative">
        <Input
          id={id}
          type={show ? 'text' : 'password'}
          value={value}
          onChange={e => onChange(e.target.value)}
          autoComplete={autoComplete}
          className="pr-10"
        />
        <button
          type="button"
          onClick={() => setShow(s => !s)}
          className="absolute right-0 top-0 h-full px-3 text-muted-foreground hover:text-foreground"
          aria-label={show ? 'Hide password' : 'Show password'}
        >
          {show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
        </button>
      </div>
    </div>
  );
}

export default function Profile() {
  const { user, userRoles } = useAuth();
  const { toast } = useToast();

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);

  const [currentPw, setCurrentPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [confirmPw, setConfirmPw] = useState('');
  const [savingPw, setSavingPw] = useState(false);

  const email = user?.email ?? '';
  const username = email.endsWith('@hidayah.local') ? email.split('@')[0] : email;

  useEffect(() => {
    if (!user) return;
    setLoadingProfile(true);
    supabase
      .from('profiles')
      .select('full_name, phone')
      .eq('id', user.id)
      .maybeSingle()
      .then(({ data }) => {
        setFullName(data?.full_name || (user.user_metadata as any)?.full_name || '');
        setPhone(data?.phone || '');
        setLoadingProfile(false);
      });
  }, [user]);

  // "Change password" in the header menu links to /profile#password.
  const location = useLocation();
  useEffect(() => {
    if (location.hash !== '#password') return;
    const t = setTimeout(() => {
      document.getElementById('password')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      document.getElementById('current_password')?.focus({ preventScroll: true });
    }, 50);
    return () => clearTimeout(t);
  }, [location.hash, location.key]);

  const initials =(fullName || username || 'U').split(' ').filter(Boolean).map(n => n[0]).slice(0, 2).join('').toUpperCase();

  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    const name = fullName.trim();
    if (!name) {
      toast({ title: 'Name is required', variant: 'destructive' });
      return;
    }
    setSavingProfile(true);
    const { data, error } = await supabase
      .from('profiles')
      .update({ full_name: name, phone: phone.trim() || null })
      .eq('id', user.id)
      .select('id');
    setSavingProfile(false);
    if (error || !data?.length) {
      toast({ title: 'Could not save profile', description: error?.message ?? 'Profile not found.', variant: 'destructive' });
      return;
    }
    window.dispatchEvent(new CustomEvent(PROFILE_UPDATED_EVENT, { detail: { full_name: name } }));
    toast({ title: 'Profile updated' });
  };

  const changePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    if (!currentPw) {
      toast({ title: 'Enter your current password', variant: 'destructive' });
      return;
    }
    if (newPw.length < MIN_PASSWORD) {
      toast({ title: `New password must be at least ${MIN_PASSWORD} characters`, variant: 'destructive' });
      return;
    }
    if (newPw !== confirmPw) {
      toast({ title: 'New passwords do not match', variant: 'destructive' });
      return;
    }
    if (newPw === currentPw) {
      toast({ title: 'New password must be different from the current one', variant: 'destructive' });
      return;
    }
    setSavingPw(true);
    // Confirm the current password before changing it.
    const { error: verifyError } = await supabase.auth.signInWithPassword({ email, password: currentPw });
    if (verifyError) {
      setSavingPw(false);
      toast({ title: 'Current password is incorrect', variant: 'destructive' });
      return;
    }
    const { error } = await supabase.auth.updateUser({ password: newPw });
    setSavingPw(false);
    if (error) {
      toast({ title: 'Could not change password', description: error.message, variant: 'destructive' });
      return;
    }
    setCurrentPw(''); setNewPw(''); setConfirmPw('');
    toast({ title: 'Password changed', description: 'Use your new password next time you sign in.' });
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <UserRound className="w-6 h-6 text-primary" /> My Profile
        </h1>
        <p className="text-sm text-muted-foreground">Update your details and change your password</p>
      </div>

      {/* Identity */}
      <div className="bg-card rounded-xl shadow-card p-4 sm:p-5 flex items-center gap-4">
        <div className="w-14 h-14 rounded-full gradient-primary flex items-center justify-center text-lg font-bold text-primary-foreground shrink-0">
          {initials}
        </div>
        <div className="min-w-0">
          <p className="font-semibold text-base break-words">{fullName || username}</p>
          <p className="text-sm text-muted-foreground break-all">Username: {username}</p>
          {userRoles.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mt-1.5">
              {userRoles.map(r => <Badge key={r} variant="secondary" className="text-[10px]">{roleLabel(r)}</Badge>)}
            </div>
          )}
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Details */}
        <form onSubmit={saveProfile} className="bg-card rounded-xl shadow-card p-4 sm:p-5 space-y-4">
          <div>
            <h2 className="font-semibold">Personal details</h2>
            <p className="text-xs text-muted-foreground">Your name is shown across the app.</p>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="full_name">Full name</Label>
            <Input id="full_name" value={fullName} onChange={e => setFullName(e.target.value)} disabled={loadingProfile} autoComplete="name" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="phone">Phone</Label>
            <Input id="phone" type="tel" value={phone} onChange={e => setPhone(e.target.value)} disabled={loadingProfile} autoComplete="tel" placeholder="03xx xxxxxxx" />
          </div>
          <Button type="submit" className="w-full sm:w-auto gap-2" disabled={savingProfile || loadingProfile}>
            {savingProfile ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            Save changes
          </Button>
        </form>

        {/* Password */}
        <form id="password" onSubmit={changePassword} className="bg-card rounded-xl shadow-card p-4 sm:p-5 space-y-4 scroll-mt-20">
          <div>
            <h2 className="font-semibold">Change password</h2>
            <p className="text-xs text-muted-foreground">At least {MIN_PASSWORD} characters.</p>
          </div>
          <PasswordField id="current_password" label="Current password" value={currentPw} onChange={setCurrentPw} autoComplete="current-password" />
          <PasswordField id="new_password" label="New password" value={newPw} onChange={setNewPw} autoComplete="new-password" />
          <PasswordField id="confirm_password" label="Confirm new password" value={confirmPw} onChange={setConfirmPw} autoComplete="new-password" />
          <Button type="submit" className="w-full sm:w-auto gap-2" disabled={savingPw}>
            {savingPw ? <Loader2 className="w-4 h-4 animate-spin" /> : <KeyRound className="w-4 h-4" />}
            Change password
          </Button>
        </form>
      </div>
    </div>
  );
}
