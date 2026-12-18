import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';

export type Asset = {
  id: string;
  name: string;
  category: string;
  quantity: number;
  condition: string;
  location: string | null;
  purchase_date: string | null;
  purchase_cost: number | null;
  notes: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
};

export type AssetInsert = Omit<Asset, 'id' | 'created_at' | 'updated_at'>;

export function useAssets() {
  return useQuery({
    queryKey: ['assets'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('assets')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data as Asset[];
    },
  });
}

export function useAddAsset() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (asset: Partial<AssetInsert>) => {
      const { data, error } = await supabase.from('assets').insert(asset as any).select().single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['assets'] });
      toast({ title: 'Asset added successfully' });
    },
    onError: (e: Error) => {
      toast({ title: 'Error adding asset', description: e.message, variant: 'destructive' });
    },
  });
}

export function useUpdateAsset() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...updates }: Partial<Asset> & { id: string }) => {
      const { data, error } = await supabase.from('assets').update(updates as any).eq('id', id).select().single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['assets'] });
      toast({ title: 'Asset updated successfully' });
    },
    onError: (e: Error) => {
      toast({ title: 'Error updating asset', description: e.message, variant: 'destructive' });
    },
  });
}

export function useDeleteAsset() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('assets').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['assets'] });
      toast({ title: 'Asset deleted' });
    },
    onError: (e: Error) => {
      toast({ title: 'Error deleting asset', description: e.message, variant: 'destructive' });
    },
  });
}
