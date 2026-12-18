import { useState } from 'react';
import { Shield, UserPlus, X, Users, Pencil } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
} from '@/components/ui/dialog';
import {
  Form, FormControl, FormField, FormItem, FormLabel, FormMessage,
} from '@/components/ui/form';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useUsersWithRoles, useAssignRole, useRemoveRole, useCreateUser, useUpdateUser, type UserWithRoles } from '@/hooks/useUserManagement';
import { useAuth } from '@/contexts/AuthContext';
import { Constants } from '@/integrations/supabase/types';

const ALL_ROLES = Constants.public.Enums.app_role;

const roleColors: Record<string, string> = {
  super_admin: 'bg-destructive/10 text-destructive border-destructive/30',
  admin: 'bg-primary/10 text-primary border-primary/30',
  academic_coordinator: 'bg-info/10 text-info border-info/30',
  tarbiyah_coordinator: 'bg-accent/10 text-accent border-accent/30',
  teacher: 'bg-success/10 text-success border-success/30',
  parent: 'bg-warning/10 text-warning border-warning/30',
};

const createUserSchema = z.object({
  username: z.string().min(3, 'Min 3 characters').regex(/^[a-zA-Z0-9_]+$/, 'Only letters, numbers, underscores'),
  password: z.string().min(6, 'Min 6 characters'),
  fullName: z.string().min(2, 'Required'),
  role: z.string().min(1, 'Select a role'),
});

const editUserSchema = z.object({
  fullName: z.string().min(2, 'Required'),
  username: z.string().regex(/^[a-zA-Z0-9_]*$/, 'Only letters, numbers, underscores').optional().or(z.literal('')),
  password: z.string().optional().or(z.literal('')).refine(v => !v || v.length >= 6, 'Min 6 characters'),
});

export default function Settings() {
  const { isAdmin } = useAuth();

  if (!isAdmin) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
        <Shield className="w-12 h-12 text-muted-foreground mb-4" />
        <h1 className="text-xl font-bold mb-2">Access Denied</h1>
        <p className="text-sm text-muted-foreground">Only administrators can access settings.</p>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold">Settings</h1>
        <p className="text-sm text-muted-foreground">Manage users, roles, and permissions</p>
      </div>
      <Tabs defaultValue="users">
        <TabsList>
          <TabsTrigger value="users" className="gap-1.5">
            <Users className="w-4 h-4" /> Users & Roles
          </TabsTrigger>
        </TabsList>
        <TabsContent value="users"><UsersRolesTab /></TabsContent>
      </Tabs>
    </div>
  );
}

function UsersRolesTab() {
  const [createOpen, setCreateOpen] = useState(false);
  const [assignOpen, setAssignOpen] = useState<string | null>(null);
  const [assignRole, setAssignRole] = useState('');
  const [editUser, setEditUser] = useState<UserWithRoles | null>(null);

  const { data: users = [], isLoading } = useUsersWithRoles();
  const assignMutation = useAssignRole();
  const removeMutation = useRemoveRole();
  const createMutation = useCreateUser();
  const updateMutation = useUpdateUser();

  const form = useForm({
    resolver: zodResolver(createUserSchema),
    defaultValues: { username: '', password: '', fullName: '', role: '' },
  });

  const editForm = useForm({
    resolver: zodResolver(editUserSchema),
    defaultValues: { fullName: '', username: '', password: '' },
  });

  const handleCreate = (values: z.infer<typeof createUserSchema>) => {
    createMutation.mutate(values as { username: string; password: string; fullName: string; role: string }, {
      onSuccess: () => { setCreateOpen(false); form.reset(); },
    });
  };

  const handleEdit = (values: z.infer<typeof editUserSchema>) => {
    if (!editUser) return;
    const payload: { userId: string; username?: string; password?: string; fullName?: string } = {
      userId: editUser.id,
      fullName: values.fullName,
    };
    if (values.username) payload.username = values.username;
    if (values.password) payload.password = values.password;
    updateMutation.mutate(payload, {
      onSuccess: () => { setEditUser(null); editForm.reset(); },
    });
  };

  const openEdit = (u: UserWithRoles) => {
    editForm.reset({ fullName: u.full_name, username: '', password: '' });
    setEditUser(u);
  };

  const handleAssign = (userId: string) => {
    if (!assignRole) return;
    assignMutation.mutate({ userId, role: assignRole }, {
      onSuccess: () => { setAssignOpen(null); setAssignRole(''); },
    });
  };

  return (
    <div className="space-y-4 mt-4">
      <div className="flex justify-end">
        <Button className="gradient-primary text-primary-foreground gap-2" onClick={() => setCreateOpen(true)}>
          <UserPlus className="w-4 h-4" /> Create User
        </Button>
      </div>

      <div className="grid gap-3">
        {isLoading && Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-20 rounded-xl" />)}

        {!isLoading && users.map(u => (
          <div key={u.id} className="bg-card rounded-xl shadow-card p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full gradient-primary flex items-center justify-center text-sm font-bold text-primary-foreground">
                  {u.full_name.split(' ').map(n => n[0]).slice(0, 2).join('')}
                </div>
                <div>
                  <p className="font-semibold text-sm">{u.full_name}</p>
                  <p className="text-xs text-muted-foreground">{u.phone || 'No phone'}</p>
                </div>
              </div>
              <div className="flex flex-col gap-1.5">
                <Button variant="outline" size="sm" className="text-xs gap-1" onClick={() => openEdit(u)}>
                  <Pencil className="w-3 h-3" /> Edit
                </Button>
                <Button variant="outline" size="sm" className="text-xs gap-1" onClick={() => setAssignOpen(u.id)}>
                  <Shield className="w-3 h-3" /> Add Role
                </Button>
              </div>
            </div>
            <div className="flex flex-wrap gap-1.5 mt-3">
              {u.roles.length === 0 && <span className="text-xs text-muted-foreground">No roles assigned</span>}
              {u.roles.map(role => (
                <Badge key={role} variant="outline" className={`text-[10px] gap-1 ${roleColors[role] ?? ''}`}>
                  {role.replace(/_/g, ' ')}
                  <button
                    onClick={() => removeMutation.mutate({ userId: u.id, role })}
                    className="ml-0.5 hover:text-destructive"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </Badge>
              ))}
            </div>
          </div>
        ))}

        {!isLoading && users.length === 0 && (
          <div className="text-center py-12 text-muted-foreground text-sm">No users found.</div>
        )}
      </div>

      {/* Assign Role Dialog */}
      <Dialog open={!!assignOpen} onOpenChange={() => setAssignOpen(null)}>
        <DialogContent className="max-w-sm">
          <DialogHeader><DialogTitle>Assign Role</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <Select value={assignRole} onValueChange={setAssignRole}>
              <SelectTrigger><SelectValue placeholder="Select role" /></SelectTrigger>
              <SelectContent>
                {ALL_ROLES.map(r => (
                  <SelectItem key={r} value={r}>{r.replace(/_/g, ' ')}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setAssignOpen(null)}>Cancel</Button>
              <Button
                disabled={!assignRole || assignMutation.isPending}
                className="gradient-primary text-primary-foreground"
                onClick={() => assignOpen && handleAssign(assignOpen)}
              >
                {assignMutation.isPending ? 'Assigning...' : 'Assign'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Create User Dialog */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>Create New User</DialogTitle></DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(handleCreate)} className="space-y-4">
              <FormField control={form.control} name="fullName" render={({ field }) => (
                <FormItem>
                  <FormLabel>Full Name *</FormLabel>
                  <FormControl><Input placeholder="e.g., Ustadh Khalid" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <div className="grid grid-cols-2 gap-4">
                <FormField control={form.control} name="username" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Username *</FormLabel>
                    <FormControl><Input placeholder="e.g., khalid" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="password" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Password *</FormLabel>
                    <FormControl><Input type="password" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
              </div>
              <FormField control={form.control} name="role" render={({ field }) => (
                <FormItem>
                  <FormLabel>Role *</FormLabel>
                  <Select value={field.value} onValueChange={field.onChange}>
                    <FormControl><SelectTrigger><SelectValue placeholder="Select role" /></SelectTrigger></FormControl>
                    <SelectContent>
                      {ALL_ROLES.map(r => (
                        <SelectItem key={r} value={r}>{r.replace(/_/g, ' ')}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )} />
              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => setCreateOpen(false)}>Cancel</Button>
                <Button type="submit" disabled={createMutation.isPending} className="gradient-primary text-primary-foreground">
                  {createMutation.isPending ? 'Creating...' : 'Create User'}
                </Button>
              </div>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      {/* Edit User Dialog */}
      <Dialog open={!!editUser} onOpenChange={(o) => !o && setEditUser(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Edit User</DialogTitle>
          </DialogHeader>
          <Form {...editForm}>
            <form onSubmit={editForm.handleSubmit(handleEdit)} className="space-y-4">
              <FormField control={editForm.control} name="fullName" render={({ field }) => (
                <FormItem>
                  <FormLabel>Full Name *</FormLabel>
                  <FormControl><Input {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={editForm.control} name="username" render={({ field }) => (
                <FormItem>
                  <FormLabel>New Username</FormLabel>
                  <FormControl><Input placeholder="Leave blank to keep current" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={editForm.control} name="password" render={({ field }) => (
                <FormItem>
                  <FormLabel>New Password</FormLabel>
                  <FormControl><Input type="password" placeholder="Leave blank to keep current" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <p className="text-xs text-muted-foreground">
                Only fill in the fields you want to change.
              </p>
              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => setEditUser(null)}>Cancel</Button>
                <Button type="submit" disabled={updateMutation.isPending} className="gradient-primary text-primary-foreground">
                  {updateMutation.isPending ? 'Saving...' : 'Save Changes'}
                </Button>
              </div>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
