import { useState } from 'react';
import { Library, Plus, Pencil, Trash2 } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import {
  useSeeratTopics, useUpsertSeeratTopic, useDeleteSeeratTopic,
  useHadeesCatalog, useUpsertHadeesCatalog, useDeleteHadeesCatalog,
  useDuaCatalog, useUpsertDuaCatalog, useDeleteDuaCatalog,
} from '@/hooks/useTarbiyahMasters';

const FIELD_DEFS: Record<string, { key: string; label: string; type?: 'text' | 'textarea'; placeholder?: string }[]> = {
  seerat: [
    { key: 'title', label: 'Topic Title *', placeholder: 'e.g., Hijrah to Madinah' },
    { key: 'category', label: 'Category', placeholder: 'e.g., Madinah Era' },
    { key: 'description', label: 'Description', type: 'textarea' },
  ],
  hadees: [
    { key: 'hadees_text', label: 'Hadees Text *', type: 'textarea' },
    { key: 'reference', label: 'Reference', placeholder: 'e.g., Bukhari #1' },
    { key: 'category', label: 'Category', placeholder: 'e.g., Manners' },
  ],
  dua: [
    { key: 'name', label: 'Dua Name *', placeholder: 'e.g., Dua before eating' },
    { key: 'category', label: 'Category', placeholder: 'daily / salah / travel / food / morning/evening / other' },
    { key: 'arabic_text', label: 'Arabic Text', type: 'textarea' },
    { key: 'translation', label: 'Translation', type: 'textarea' },
  ],
};

export default function TarbiyahMasters() {
  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
          <Library className="w-6 h-6 text-primary" /> Tarbiyah Masters
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Manage selectable lists for Seerat, Hadees, and Dua tracking.
        </p>
      </div>

      <Tabs defaultValue="seerat">
        <TabsList>
          <TabsTrigger value="seerat">Seerat Topics</TabsTrigger>
          <TabsTrigger value="hadees">Hadees Catalog</TabsTrigger>
          <TabsTrigger value="dua">Dua Catalog</TabsTrigger>
        </TabsList>

        <TabsContent value="seerat">
          <MasterSection
            kind="seerat"
            primary="title"
            useList={useSeeratTopics}
            useUpsert={useUpsertSeeratTopic}
            useDelete={useDeleteSeeratTopic}
            extraColumns={[{ key: 'category', label: 'Category' }]}
          />
        </TabsContent>
        <TabsContent value="hadees">
          <MasterSection
            kind="hadees"
            primary="hadees_text"
            useList={useHadeesCatalog}
            useUpsert={useUpsertHadeesCatalog}
            useDelete={useDeleteHadeesCatalog}
            extraColumns={[{ key: 'reference', label: 'Reference' }, { key: 'category', label: 'Category' }]}
            truncatePrimary
          />
        </TabsContent>
        <TabsContent value="dua">
          <MasterSection
            kind="dua"
            primary="name"
            useList={useDuaCatalog}
            useUpsert={useUpsertDuaCatalog}
            useDelete={useDeleteDuaCatalog}
            extraColumns={[{ key: 'category', label: 'Category' }]}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}

function MasterSection({
  kind, primary, useList, useUpsert, useDelete, extraColumns, truncatePrimary,
}: {
  kind: 'seerat' | 'hadees' | 'dua';
  primary: string;
  useList: () => any;
  useUpsert: () => any;
  useDelete: () => any;
  extraColumns: { key: string; label: string }[];
  truncatePrimary?: boolean;
}) {
  const { data: items = [], isLoading } = useList();
  const upsert = useUpsert();
  const remove = useDelete();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [form, setForm] = useState<any>({});

  const fields = FIELD_DEFS[kind];

  const openNew = () => {
    setEditing(null);
    setForm({ is_active: true, sort_order: (items?.length || 0) * 10 + 10 });
    setOpen(true);
  };
  const openEdit = (row: any) => {
    setEditing(row);
    setForm(row);
    setOpen(true);
  };

  const handleSave = () => {
    const payload: any = { ...form };
    fields.forEach(f => {
      if (payload[f.key] === '') payload[f.key] = null;
    });
    if (!payload[primary]) return;
    upsert.mutate(payload, { onSuccess: () => setOpen(false) });
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button onClick={openNew} size="sm"><Plus className="w-4 h-4 mr-1" /> Add</Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>{editing ? 'Edit' : 'Add'} {kind === 'seerat' ? 'Seerat Topic' : kind === 'hadees' ? 'Hadees' : 'Dua'}</DialogTitle>
            </DialogHeader>
            <div className="space-y-3">
              {fields.map(f => (
                <div key={f.key}>
                  <Label>{f.label}</Label>
                  {f.type === 'textarea' ? (
                    <Textarea
                      rows={3}
                      value={form[f.key] ?? ''}
                      placeholder={f.placeholder}
                      onChange={e => setForm({ ...form, [f.key]: e.target.value })}
                    />
                  ) : (
                    <Input
                      value={form[f.key] ?? ''}
                      placeholder={f.placeholder}
                      onChange={e => setForm({ ...form, [f.key]: e.target.value })}
                    />
                  )}
                </div>
              ))}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label>Sort Order</Label>
                  <Input
                    type="number"
                    value={form.sort_order ?? 0}
                    onChange={e => setForm({ ...form, sort_order: Number(e.target.value) })}
                  />
                </div>
                <div className="flex items-end gap-2">
                  <Switch
                    checked={form.is_active ?? true}
                    onCheckedChange={v => setForm({ ...form, is_active: v })}
                  />
                  <Label className="mb-2">Active</Label>
                </div>
              </div>
              <Button onClick={handleSave} disabled={upsert.isPending} className="w-full">
                {editing ? 'Update' : 'Save'}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="bg-card rounded-xl border border-border overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{kind === 'seerat' ? 'Topic' : kind === 'hadees' ? 'Hadees' : 'Name'}</TableHead>
              {extraColumns.map(c => <TableHead key={c.key}>{c.label}</TableHead>)}
              <TableHead className="w-20 text-center">Active</TableHead>
              <TableHead className="w-24 text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow><TableCell colSpan={3 + extraColumns.length} className="text-center py-8 text-muted-foreground">Loading...</TableCell></TableRow>
            ) : items.length === 0 ? (
              <TableRow><TableCell colSpan={3 + extraColumns.length} className="text-center py-8 text-muted-foreground">No entries yet</TableCell></TableRow>
            ) : items.map((row: any) => (
              <TableRow key={row.id}>
                <TableCell className={truncatePrimary ? 'max-w-md truncate' : 'font-medium'}>
                  {row[primary]}
                </TableCell>
                {extraColumns.map(c => (
                  <TableCell key={c.key} className="text-sm text-muted-foreground">{row[c.key] || '—'}</TableCell>
                ))}
                <TableCell className="text-center">
                  {row.is_active ? <Badge variant="default">Yes</Badge> : <Badge variant="secondary">No</Badge>}
                </TableCell>
                <TableCell className="text-right">
                  <Button variant="ghost" size="icon" onClick={() => openEdit(row)}>
                    <Pencil className="w-4 h-4" />
                  </Button>
                  <Button variant="ghost" size="icon" onClick={() => {
                    if (confirm('Delete this entry?')) remove.mutate(row.id);
                  }}>
                    <Trash2 className="w-4 h-4 text-destructive" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
