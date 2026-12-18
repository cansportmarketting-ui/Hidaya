import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';

export interface UserWithRoles {
  id: string;
  full_name: string;
  phone: string | null;
  roles: string[];
}

export function useUsersWithRoles() {
  return useQuery({
    queryKey: ['users_with_roles'],
    queryFn: async () => {
      // Get all profiles
      const { data: profiles, error: pErr } = await supabase
        .from('profiles')
        .select('id, full_name, phone');
      if (pErr) throw pErr;

      // Get all roles
      const { data: roles, error: rErr } = await supabase
        .from('user_roles')
        .select('user_id, role');
      if (rErr) throw rErr;

      const roleMap: Record<string, string[]> = {};
      roles?.forEach(r => {
        if (!roleMap[r.user_id]) roleMap[r.user_id] = [];
        roleMap[r.user_id].push(r.role);
      });

      return (profiles ?? []).map(p => ({
        id: p.id,
        full_name: p.full_name,
        phone: p.phone,
        roles: roleMap[p.id] ?? [],
      })) as UserWithRoles[];
    },
  });
}

export function useAssignRole() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ userId, role }: { userId: string; role: string }) => {
      const { error } = await supabase
        .from('user_roles')
        .insert({ user_id: userId, role: role as any });
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['users_with_roles'] });
      toast({ title: 'Role assigned' });
    },
    onError: (e: Error) => {
      toast({ title: 'Error assigning role', description: e.message, variant: 'destructive' });
    },
  });
}

export function useRemoveRole() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ userId, role }: { userId: string; role: string }) => {
      const { error } = await supabase
        .from('user_roles')
        .delete()
        .eq('user_id', userId)
        .eq('role', role as any);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['users_with_roles'] });
      toast({ title: 'Role removed' });
    },
    onError: (e: Error) => {
      toast({ title: 'Error removing role', description: e.message, variant: 'destructive' });
    },
  });
}

export function useUpdateUser() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (params: { userId: string; username?: string; password?: string; fullName?: string }) => {
      const { data, error } = await supabase.functions.invoke('admin-update-user', {
        body: params,
      });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);
      return data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['users_with_roles'] });
      toast({ title: 'User updated successfully' });
    },
    onError: (e: Error) => {
      toast({ title: 'Error updating user', description: e.message, variant: 'destructive' });
    },
  });
}

export function useCreateUser() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (params: { username: string; password: string; fullName: string; role: string }) => {
      const { data, error } = await supabase.functions.invoke('admin-create-user', {
        body: params,
      });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);
      return data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['users_with_roles'] });
      toast({ title: 'User created successfully' });
    },
    onError: (e: Error) => {
      toast({ title: 'Error creating user', description: e.message, variant: 'destructive' });
    },
  });
}
