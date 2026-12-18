import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';

export type PettyCashRecord = {
  id: string;
  date: string;
  description: string;
  category: string;
  amount: number;
  entry_type: 'expense' | 'receipt';
  received_from: string | null;
  receipt_number: string | null;
  paid_to: string | null;
  approved_by: string | null;
  notes: string | null;
  created_by: string | null;
  created_at: string;
};

export type PettyCashInsert = Omit<PettyCashRecord, 'id' | 'created_at'>;

export function usePettyCash() {
  return useQuery({
    queryKey: ['petty_cash'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('petty_cash')
        .select('*')
        .order('date', { ascending: false })
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data as PettyCashRecord[];
    },
  });
}

export function useAddPettyCash() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (record: Partial<PettyCashInsert>) => {
      const { data, error } = await supabase.from('petty_cash').insert(record as any).select().single();
      if (error) throw error;
      return data;
    },
    onSuccess: (_d, vars) => {
      qc.invalidateQueries({ queryKey: ['petty_cash'] });
      toast({ title: vars?.entry_type === 'receipt' ? 'Receipt added' : 'Expense added' });
    },
    onError: (e: Error) => {
      toast({ title: 'Error adding entry', description: e.message, variant: 'destructive' });
    },
  });
}

export function useUpdatePettyCash() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...updates }: Partial<PettyCashRecord> & { id: string }) => {
      const { data, error } = await supabase.from('petty_cash').update(updates as any).eq('id', id).select().single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['petty_cash'] });
      toast({ title: 'Entry updated' });
    },
    onError: (e: Error) => {
      toast({ title: 'Error updating entry', description: e.message, variant: 'destructive' });
    },
  });
}

export function useDeletePettyCash() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('petty_cash').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['petty_cash'] });
      toast({ title: 'Entry deleted' });
    },
    onError: (e: Error) => {
      toast({ title: 'Error deleting entry', description: e.message, variant: 'destructive' });
    },
  });
}

/* ─── Categories master ─── */
export type PettyCashCategory = {
  id: string;
  name: string;
  type: 'expense' | 'receipt';
  is_active: boolean;
  sort_order: number;
  created_by: string | null;
  created_at: string;
};

export function usePettyCashCategories(activeOnly = false) {
  return useQuery({
    queryKey: ['petty_cash_categories', { activeOnly }],
    queryFn: async () => {
      let q = supabase.from('petty_cash_categories' as any).select('*').order('type').order('sort_order');
      if (activeOnly) q = q.eq('is_active', true);
      const { data, error } = await q;
      if (error) throw error;
      return (data ?? []) as unknown as PettyCashCategory[];
    },
  });
}

export function useUpsertPettyCashCategory() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload: Partial<PettyCashCategory> & { id?: string }) => {
      const op = payload.id
        ? supabase.from('petty_cash_categories' as any).update(payload as any).eq('id', payload.id)
        : supabase.from('petty_cash_categories' as any).insert(payload as any);
      const { error } = await op;
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['petty_cash_categories'] });
      toast({ title: 'Category saved' });
    },
    onError: (e: Error) => toast({ title: 'Error', description: e.message, variant: 'destructive' }),
  });
}

export function useDeletePettyCashCategory() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('petty_cash_categories' as any).delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['petty_cash_categories'] });
      toast({ title: 'Category removed' });
    },
    onError: (e: Error) => toast({ title: 'Error', description: e.message, variant: 'destructive' }),
  });
}
