import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Tables, TablesInsert, TablesUpdate } from '@/integrations/supabase/types';
import { toast } from '@/hooks/use-toast';

export type Book = Tables<'books_catalog'>;
export type BookInsert = TablesInsert<'books_catalog'>;
export type BookReadingLog = Tables<'book_reading_logs'>;
export type BookReadingLogInsert = TablesInsert<'book_reading_logs'>;

export function useBooks() {
  return useQuery({
    queryKey: ['books'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('books_catalog')
        .select('*')
        .order('title');
      if (error) throw error;
      return data as Book[];
    },
  });
}

export function useAddBook() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (book: BookInsert) => {
      const { data, error } = await supabase.from('books_catalog').insert(book).select().single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['books'] });
      toast({ title: 'Book added successfully' });
    },
    onError: (e: Error) => {
      toast({ title: 'Error adding book', description: e.message, variant: 'destructive' });
    },
  });
}

export function useDeleteBook() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('books_catalog').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['books'] });
      toast({ title: 'Book removed' });
    },
    onError: (e: Error) => {
      toast({ title: 'Error removing book', description: e.message, variant: 'destructive' });
    },
  });
}

export function useReadingLogs() {
  return useQuery({
    queryKey: ['reading-logs'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('book_reading_logs')
        .select('*, books_catalog(title, author, category, level), students(full_name, student_code)')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data;
    },
  });
}

export function useAddReadingLog() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (log: BookReadingLogInsert) => {
      const { data, error } = await supabase.from('book_reading_logs').insert(log).select().single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['reading-logs'] });
      toast({ title: 'Reading log added' });
    },
    onError: (e: Error) => {
      toast({ title: 'Error adding log', description: e.message, variant: 'destructive' });
    },
  });
}

export function useUpdateReadingLog() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...updates }: { id: string } & Partial<BookReadingLogInsert>) => {
      const { data, error } = await supabase.from('book_reading_logs').update(updates).eq('id', id).select().single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['reading-logs'] });
      toast({ title: 'Reading log updated' });
    },
    onError: (e: Error) => {
      toast({ title: 'Error updating log', description: e.message, variant: 'destructive' });
    },
  });
}

export function useDeleteReadingLog() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('book_reading_logs').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['reading-logs'] });
      toast({ title: 'Reading log deleted' });
    },
    onError: (e: Error) => {
      toast({ title: 'Error deleting log', description: e.message, variant: 'destructive' });
    },
  });
}
