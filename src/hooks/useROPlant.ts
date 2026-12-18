import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';

export type ROPlantSale = {
  id: string;
  date: string;
  customer_name: string;
  gallons_sold: number;
  rate_per_gallon: number;
  total_amount: number;
  payment_status: string;
  notes: string | null;
  created_by: string | null;
  created_at: string;
};

export type ROPlantExpense = {
  id: string;
  date: string;
  category: string;
  description: string;
  amount: number;
  vendor: string | null;
  notes: string | null;
  created_by: string | null;
  created_at: string;
};

export function useROPlantSales() {
  return useQuery({
    queryKey: ['ro_plant_sales'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('ro_plant_sales')
        .select('*')
        .order('date', { ascending: false });
      if (error) throw error;
      return data as ROPlantSale[];
    },
  });
}

export function useAddROPlantSale() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (sale: Partial<Omit<ROPlantSale, 'id' | 'created_at'>>) => {
      const { data, error } = await supabase.from('ro_plant_sales').insert(sale as any).select().single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['ro_plant_sales'] });
      toast({ title: 'Sale recorded successfully' });
    },
    onError: (e: Error) => {
      toast({ title: 'Error adding sale', description: e.message, variant: 'destructive' });
    },
  });
}

export function useDeleteROPlantSale() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('ro_plant_sales').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['ro_plant_sales'] });
      toast({ title: 'Sale deleted' });
    },
    onError: (e: Error) => {
      toast({ title: 'Error deleting sale', description: e.message, variant: 'destructive' });
    },
  });
}

export function useROPlantExpenses() {
  return useQuery({
    queryKey: ['ro_plant_expenses'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('ro_plant_expenses')
        .select('*')
        .order('date', { ascending: false });
      if (error) throw error;
      return data as ROPlantExpense[];
    },
  });
}

export function useAddROPlantExpense() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (expense: Partial<Omit<ROPlantExpense, 'id' | 'created_at'>>) => {
      const { data, error } = await supabase.from('ro_plant_expenses').insert(expense as any).select().single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['ro_plant_expenses'] });
      toast({ title: 'Expense recorded successfully' });
    },
    onError: (e: Error) => {
      toast({ title: 'Error adding expense', description: e.message, variant: 'destructive' });
    },
  });
}

export function useDeleteROPlantExpense() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('ro_plant_expenses').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['ro_plant_expenses'] });
      toast({ title: 'Expense deleted' });
    },
    onError: (e: Error) => {
      toast({ title: 'Error deleting expense', description: e.message, variant: 'destructive' });
    },
  });
}
