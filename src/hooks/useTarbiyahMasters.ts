import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

type MasterTable = 'seerat_topics' | 'hadees_catalog' | 'dua_catalog';

function listHook(table: MasterTable, key: string, activeOnly = false) {
  return () =>
    useQuery({
      queryKey: [key, { activeOnly }],
      queryFn: async () => {
        let q = supabase.from(table).select('*').order('sort_order', { ascending: true });
        if (activeOnly) q = q.eq('is_active', true);
        const { data, error } = await q;
        if (error) throw error;
        return data as any[];
      },
    });
}

// SEERAT TOPICS
export const useSeeratTopics = (activeOnly = false) => listHook('seerat_topics', 'seerat_topics', activeOnly)();
// HADEES CATALOG
export const useHadeesCatalog = (activeOnly = false) => listHook('hadees_catalog', 'hadees_catalog', activeOnly)();
// DUA CATALOG
export const useDuaCatalog = (activeOnly = false) => listHook('dua_catalog', 'dua_catalog', activeOnly)();

function makeMutations(table: MasterTable, key: string, label: string) {
  return {
    useUpsert: () => {
      const qc = useQueryClient();
      return useMutation({
        mutationFn: async (payload: any) => {
          const isUpdate = !!payload.id;
          const op = isUpdate
            ? supabase.from(table).update(payload).eq('id', payload.id)
            : supabase.from(table).insert(payload);
          const { error } = await op;
          if (error) throw error;
        },
        onSuccess: () => {
          qc.invalidateQueries({ queryKey: [key] });
          toast.success(`${label} saved`);
        },
        onError: (e: any) => toast.error(e.message),
      });
    },
    useDelete: () => {
      const qc = useQueryClient();
      return useMutation({
        mutationFn: async (id: string) => {
          const { error } = await supabase.from(table).delete().eq('id', id);
          if (error) throw error;
        },
        onSuccess: () => {
          qc.invalidateQueries({ queryKey: [key] });
          toast.success(`${label} removed`);
        },
        onError: (e: any) => toast.error(e.message),
      });
    },
  };
}

const seeratM = makeMutations('seerat_topics', 'seerat_topics', 'Seerat topic');
export const useUpsertSeeratTopic = seeratM.useUpsert;
export const useDeleteSeeratTopic = seeratM.useDelete;

const hadeesM = makeMutations('hadees_catalog', 'hadees_catalog', 'Hadees');
export const useUpsertHadeesCatalog = hadeesM.useUpsert;
export const useDeleteHadeesCatalog = hadeesM.useDelete;

const duaM = makeMutations('dua_catalog', 'dua_catalog', 'Dua');
export const useUpsertDuaCatalog = duaM.useUpsert;
export const useDeleteDuaCatalog = duaM.useDelete;
