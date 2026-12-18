import { useState, useMemo } from 'react';
import { DateRangeFilter } from '@/components/admin/DateRangeFilter';

const inRange = (d: string | null | undefined, from: string, to: string) => {
  if (!d) return !from && !to;
  if (from && d < from) return false;
  if (to && d > to) return false;
  return true;
};
import { Plus, Trash2, Package, SprayCan, Wallet, Pencil, Printer, MapPin } from 'lucide-react';
import { printReport } from '@/lib/printReport';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useAuth } from '@/contexts/AuthContext';

import { useAssets, useAddAsset, useUpdateAsset, useDeleteAsset, type Asset } from '@/hooks/useAssets';
import { useCleaningReports, useAddCleaningReport, useUpdateCleaningReport, useDeleteCleaningReport, type CleaningReport } from '@/hooks/useCleaningReports';
import { usePettyCash, useAddPettyCash, useUpdatePettyCash, useDeletePettyCash, usePettyCashCategories, useUpsertPettyCashCategory, useDeletePettyCashCategory, type PettyCashRecord, type PettyCashCategory } from '@/hooks/usePettyCash';
import { useCleaningAreas, useAddCleaningArea, useUpdateCleaningArea, useDeleteCleaningArea, type CleaningArea } from '@/hooks/useCleaningAreas';
import { Switch } from '@/components/ui/switch';

const assetCategories = ['furniture', 'electronics', 'stationery', 'sports', 'other'];
const assetConditions = ['good', 'fair', 'poor', 'damaged'];
const cleaningStatuses = ['completed', 'partial', 'not_done'];


const emptyAsset = { name: '', category: 'other', quantity: 1, condition: 'good', location: '', purchase_date: '', purchase_cost: '', notes: '' };

export default function AdminModule() {
  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold">Admin Module</h1>
      <Tabs defaultValue="assets" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="assets" className="gap-2 text-xs sm:text-sm">
            <Package className="w-4 h-4 hidden sm:block" /> Assets
          </TabsTrigger>
          <TabsTrigger value="cleaning" className="gap-2 text-xs sm:text-sm">
            <SprayCan className="w-4 h-4 hidden sm:block" /> Cleaning
          </TabsTrigger>
          <TabsTrigger value="petty-cash" className="gap-2 text-xs sm:text-sm">
            <Wallet className="w-4 h-4 hidden sm:block" /> Petty Cash
          </TabsTrigger>
          <TabsTrigger value="areas" className="gap-2 text-xs sm:text-sm">
            <MapPin className="w-4 h-4 hidden sm:block" /> Areas
          </TabsTrigger>
        </TabsList>
        <TabsContent value="assets"><AssetsTab /></TabsContent>
        <TabsContent value="cleaning"><CleaningTab /></TabsContent>
        <TabsContent value="petty-cash"><PettyCashTab /></TabsContent>
        <TabsContent value="areas"><AreasMasterTab /></TabsContent>
      </Tabs>
    </div>
  );
}

/* ─── Assets Tab ─── */
function AssetsTab() {
  const { data: assets = [], isLoading } = useAssets();
  const addMutation = useAddAsset();
  const updateMutation = useUpdateAsset();
  const deleteMutation = useDeleteAsset();
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Asset | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<Asset | null>(null);
  const [form, setForm] = useState(emptyAsset);
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  const filteredAssets = useMemo(() => {
    if (!dateFrom && !dateTo) return assets;
    return assets.filter(a => inRange(a.purchase_date, dateFrom, dateTo));
  }, [assets, dateFrom, dateTo]);

  const openEdit = (a: Asset) => {
    setEditing(a);
    setForm({
      name: a.name,
      category: a.category,
      quantity: a.quantity,
      condition: a.condition,
      location: a.location ?? '',
      purchase_date: a.purchase_date ?? '',
      purchase_cost: a.purchase_cost?.toString() ?? '',
      notes: a.notes ?? '',
    });
  };

  const closeEdit = () => { setEditing(null); setForm(emptyAsset); };

  const handleAdd = () => {
    addMutation.mutate({
      ...form,
      quantity: Number(form.quantity),
      purchase_cost: form.purchase_cost ? Number(form.purchase_cost) : null,
      purchase_date: form.purchase_date || null,
      location: form.location || null,
      notes: form.notes || null,
      created_by: user?.id ?? null,
    }, {
      onSuccess: () => { setOpen(false); setForm(emptyAsset); }
    });
  };

  const handleUpdate = () => {
    if (!editing) return;
    updateMutation.mutate({
      id: editing.id,
      name: form.name,
      category: form.category,
      quantity: Number(form.quantity),
      condition: form.condition,
      purchase_cost: form.purchase_cost ? Number(form.purchase_cost) : null,
      purchase_date: form.purchase_date || null,
      location: form.location || null,
      notes: form.notes || null,
    }, { onSuccess: closeEdit });
  };

  const conditionColor: Record<string, string> = {
    good: 'bg-success/10 text-success',
    fair: 'bg-warning/10 text-warning',
    poor: 'bg-orange-500/10 text-orange-600',
    damaged: 'bg-destructive/10 text-destructive',
  };

  const renderForm = () => (
    <div className="space-y-3">
      <div><Label>Name *</Label><Input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} /></div>
      <div className="grid grid-cols-2 gap-3">
        <div><Label>Category</Label>
          <Select value={form.category} onValueChange={v => setForm({ ...form, category: v })}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>{assetCategories.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
          </Select>
        </div>
        <div><Label>Condition</Label>
          <Select value={form.condition} onValueChange={v => setForm({ ...form, condition: v })}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>{assetConditions.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
          </Select>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div><Label>Quantity</Label><Input type="number" min={1} value={form.quantity} onChange={e => setForm({ ...form, quantity: Number(e.target.value) })} /></div>
        <div><Label>Location</Label><Input value={form.location} onChange={e => setForm({ ...form, location: e.target.value })} /></div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div><Label>Purchase Date</Label><Input type="date" value={form.purchase_date} onChange={e => setForm({ ...form, purchase_date: e.target.value })} /></div>
        <div><Label>Cost (PKR)</Label><Input type="number" value={form.purchase_cost} onChange={e => setForm({ ...form, purchase_cost: e.target.value })} /></div>
      </div>
      <div><Label>Notes</Label><Textarea value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} /></div>
    </div>
  );

  if (isLoading) return <div className="space-y-2 mt-4">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-12" />)}</div>;

  return (
    <div className="space-y-4 mt-4">
      <div className="flex justify-between items-center">
        <p className="text-sm text-muted-foreground">{assets.length} assets registered</p>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button size="sm" className="gap-2"><Plus className="w-4 h-4" /> Add Asset</Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader><DialogTitle>Add Asset</DialogTitle></DialogHeader>
            {renderForm()}
            <Button onClick={handleAdd} disabled={!form.name || addMutation.isPending} className="w-full">
              {addMutation.isPending ? 'Adding...' : 'Add Asset'}
            </Button>
          </DialogContent>
        </Dialog>
      </div>

      <div className="flex flex-wrap items-end gap-2">
        <div className="flex-1 min-w-[260px]">
          <DateRangeFilter
            from={dateFrom} to={dateTo}
            onFromChange={setDateFrom} onToChange={setDateTo}
            onClear={() => { setDateFrom(''); setDateTo(''); }}
            resultCount={filteredAssets.length} totalCount={assets.length}
          />
        </div>
        <Button
          variant="outline" size="sm" className="h-9 gap-1.5"
          disabled={filteredAssets.length === 0}
          onClick={() => printReport({
            title: 'Assets Register',
            dateFrom, dateTo,
            columns: [
              { header: 'Name' }, { header: 'Category' },
              { header: 'Qty', align: 'right' }, { header: 'Condition' },
              { header: 'Location' }, { header: 'Purchase Date' },
              { header: 'Cost (PKR)', align: 'right' },
            ],
            rows: filteredAssets.map(a => [
              a.name, a.category, a.quantity, a.condition,
              a.location ?? '—', a.purchase_date ?? '—',
              a.purchase_cost != null ? Number(a.purchase_cost).toLocaleString() : '—',
            ]),
            printedBy: user?.email ?? null,
          })}
        >
          <Printer className="w-4 h-4" /> Print
        </Button>
      </div>

      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Qty</TableHead>
              <TableHead>Condition</TableHead>
              <TableHead>Location</TableHead>
              <TableHead className="w-20">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredAssets.map(a => (
              <TableRow key={a.id}>
                <TableCell className="font-medium">{a.name}</TableCell>
                <TableCell><Badge variant="secondary" className="text-[10px]">{a.category}</Badge></TableCell>
                <TableCell>{a.quantity}</TableCell>
                <TableCell><Badge variant="secondary" className={`text-[10px] ${conditionColor[a.condition] || ''}`}>{a.condition}</Badge></TableCell>
                <TableCell className="text-muted-foreground text-xs">{a.location || '—'}</TableCell>
                <TableCell>
                  <div className="flex gap-1">
                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openEdit(a)}>
                      <Pencil className="w-4 h-4" />
                    </Button>
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => setConfirmDelete(a)}>
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
            {filteredAssets.length === 0 && (
              <TableRow><TableCell colSpan={6} className="text-center py-8 text-muted-foreground">{assets.length === 0 ? 'No assets yet' : 'No assets in selected date range'}</TableCell></TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* Edit Dialog */}
      <Dialog open={!!editing} onOpenChange={o => !o && closeEdit()}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>Edit Asset</DialogTitle></DialogHeader>
          {renderForm()}
          <Button onClick={handleUpdate} disabled={!form.name || updateMutation.isPending} className="w-full">
            {updateMutation.isPending ? 'Saving...' : 'Save Changes'}
          </Button>
        </DialogContent>
      </Dialog>

      {/* Delete confirmation */}
      <AlertDialog open={!!confirmDelete} onOpenChange={o => !o && setConfirmDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete asset?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete <span className="font-semibold">{confirmDelete?.name}</span>. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => {
                if (confirmDelete) deleteMutation.mutate(confirmDelete.id);
                setConfirmDelete(null);
              }}
            >Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

/* ─── Cleaning Tab ─── */
function CleaningTab() {
  const { data: reports = [], isLoading } = useCleaningReports();
  const { data: areaList = [] } = useCleaningAreas(true);
  const addMutation = useAddCleaningReport();
  const updateMutation = useUpdateCleaningReport();
  const deleteMutation = useDeleteCleaningReport();
  const { user } = useAuth();
  const today = new Date().toISOString().split('T')[0];
  const emptyReport = { date: today, area: '', cleaned_by: '', status: 'completed', remarks: '', inspected_by: '' };

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<CleaningReport | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<CleaningReport | null>(null);
  const [form, setForm] = useState(emptyReport);
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  const filteredReports = useMemo(() => {
    if (!dateFrom && !dateTo) return reports;
    return reports.filter(r => inRange(r.date, dateFrom, dateTo));
  }, [reports, dateFrom, dateTo]);

  const openEdit = (r: CleaningReport) => {
    setEditing(r);
    setForm({
      date: r.date,
      area: r.area,
      cleaned_by: r.cleaned_by,
      status: r.status,
      remarks: r.remarks ?? '',
      inspected_by: r.inspected_by ?? '',
    });
  };
  const closeEdit = () => { setEditing(null); setForm(emptyReport); };

  const handleAdd = () => {
    addMutation.mutate({
      ...form,
      remarks: form.remarks || null,
      inspected_by: form.inspected_by || null,
      created_by: user?.id ?? null,
    }, { onSuccess: () => { setOpen(false); setForm(emptyReport); } });
  };

  const handleUpdate = () => {
    if (!editing) return;
    updateMutation.mutate({
      id: editing.id,
      date: form.date,
      area: form.area,
      cleaned_by: form.cleaned_by,
      status: form.status,
      remarks: form.remarks || null,
      inspected_by: form.inspected_by || null,
    }, { onSuccess: closeEdit });
  };

  const statusColor: Record<string, string> = {
    completed: 'bg-success/10 text-success',
    partial: 'bg-warning/10 text-warning',
    not_done: 'bg-destructive/10 text-destructive',
  };

  const renderForm = () => (
    <div className="space-y-3">
      <div><Label>Date</Label><Input type="date" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} /></div>
      <div><Label>Area *</Label>
        <Select value={form.area} onValueChange={v => setForm({ ...form, area: v })}>
          <SelectTrigger><SelectValue placeholder={areaList.length ? 'Select area' : 'Add areas in Areas tab first'} /></SelectTrigger>
          <SelectContent>{areaList.map(a => <SelectItem key={a.id} value={a.name}>{a.name}</SelectItem>)}</SelectContent>
        </Select>
      </div>
      <div><Label>Cleaned By *</Label><Input value={form.cleaned_by} onChange={e => setForm({ ...form, cleaned_by: e.target.value })} /></div>
      <div><Label>Status</Label>
        <Select value={form.status} onValueChange={v => setForm({ ...form, status: v })}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>{cleaningStatuses.map(s => <SelectItem key={s} value={s}>{s.replace('_', ' ')}</SelectItem>)}</SelectContent>
        </Select>
      </div>
      <div><Label>Inspected By</Label><Input value={form.inspected_by} onChange={e => setForm({ ...form, inspected_by: e.target.value })} /></div>
      <div><Label>Remarks</Label><Textarea value={form.remarks} onChange={e => setForm({ ...form, remarks: e.target.value })} /></div>
    </div>
  );

  if (isLoading) return <div className="space-y-2 mt-4">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-12" />)}</div>;

  return (
    <div className="space-y-4 mt-4">
      <div className="flex justify-between items-center">
        <p className="text-sm text-muted-foreground">{reports.length} reports</p>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button size="sm" className="gap-2"><Plus className="w-4 h-4" /> Add Report</Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader><DialogTitle>Add Cleaning Report</DialogTitle></DialogHeader>
            {renderForm()}
            <Button onClick={handleAdd} disabled={!form.area || !form.cleaned_by || addMutation.isPending} className="w-full">
              {addMutation.isPending ? 'Adding...' : 'Add Report'}
            </Button>
          </DialogContent>
        </Dialog>
      </div>

      <div className="flex flex-wrap items-end gap-2">
        <div className="flex-1 min-w-[260px]">
          <DateRangeFilter
            from={dateFrom} to={dateTo}
            onFromChange={setDateFrom} onToChange={setDateTo}
            onClear={() => { setDateFrom(''); setDateTo(''); }}
            resultCount={filteredReports.length} totalCount={reports.length}
          />
        </div>
        <Button
          variant="outline" size="sm" className="h-9 gap-1.5"
          disabled={filteredReports.length === 0}
          onClick={() => printReport({
            title: 'Cleaning Reports',
            dateFrom, dateTo,
            columns: [
              { header: 'Date' }, { header: 'Area' }, { header: 'Cleaned By' },
              { header: 'Status' }, { header: 'Inspected By' }, { header: 'Remarks' },
            ],
            rows: filteredReports.map(r => [
              r.date, r.area, r.cleaned_by, r.status.replace('_', ' '),
              r.inspected_by ?? '—', r.remarks ?? '—',
            ]),
            printedBy: user?.email ?? null,
          })}
        >
          <Printer className="w-4 h-4" /> Print
        </Button>
      </div>

      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Date</TableHead>
              <TableHead>Area</TableHead>
              <TableHead>Cleaned By</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Inspected By</TableHead>
              <TableHead className="w-20">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredReports.map(r => (
              <TableRow key={r.id}>
                <TableCell className="text-xs">{r.date}</TableCell>
                <TableCell className="font-medium">{r.area}</TableCell>
                <TableCell>{r.cleaned_by}</TableCell>
                <TableCell><Badge variant="secondary" className={`text-[10px] ${statusColor[r.status] || ''}`}>{r.status.replace('_', ' ')}</Badge></TableCell>
                <TableCell className="text-muted-foreground text-xs">{r.inspected_by || '—'}</TableCell>
                <TableCell>
                  <div className="flex gap-1">
                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openEdit(r)}>
                      <Pencil className="w-4 h-4" />
                    </Button>
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => setConfirmDelete(r)}>
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
            {filteredReports.length === 0 && (
              <TableRow><TableCell colSpan={6} className="text-center py-8 text-muted-foreground">{reports.length === 0 ? 'No cleaning reports yet' : 'No reports in selected date range'}</TableCell></TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <Dialog open={!!editing} onOpenChange={o => !o && closeEdit()}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>Edit Cleaning Report</DialogTitle></DialogHeader>
          {renderForm()}
          <Button onClick={handleUpdate} disabled={!form.area || !form.cleaned_by || updateMutation.isPending} className="w-full">
            {updateMutation.isPending ? 'Saving...' : 'Save Changes'}
          </Button>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!confirmDelete} onOpenChange={o => !o && setConfirmDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete report?</AlertDialogTitle>
            <AlertDialogDescription>
              Permanently delete cleaning report for <span className="font-semibold">{confirmDelete?.area}</span> on {confirmDelete?.date}.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => {
                if (confirmDelete) deleteMutation.mutate(confirmDelete.id);
                setConfirmDelete(null);
              }}
            >Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

/* ─── Petty Cash Tab (Ledger) ─── */
function PettyCashTab() {
  return (
    <Tabs defaultValue="ledger" className="mt-4">
      <TabsList className="grid w-full grid-cols-3">
        <TabsTrigger value="ledger" className="text-xs sm:text-sm">Ledger</TabsTrigger>
        <TabsTrigger value="analysis" className="text-xs sm:text-sm">Expense Analysis</TabsTrigger>
        <TabsTrigger value="categories" className="text-xs sm:text-sm">Categories</TabsTrigger>
      </TabsList>
      <TabsContent value="ledger"><LedgerView /></TabsContent>
      <TabsContent value="analysis"><AnalysisView /></TabsContent>
      <TabsContent value="categories"><PettyCashCategoriesTab /></TabsContent>
    </Tabs>
  );
}

const fmtPKR = (n: number) => `PKR ${Math.round(n).toLocaleString()}`;

function LedgerView() {
  const { data: records = [], isLoading } = usePettyCash();
  const { data: categories = [] } = usePettyCashCategories(true);
  const addMutation = useAddPettyCash();
  const updateMutation = useUpdatePettyCash();
  const deleteMutation = useDeletePettyCash();
  const { user } = useAuth();
  const today = new Date().toISOString().split('T')[0];
  const emptyForm = {
    entry_type: 'expense' as 'expense' | 'receipt',
    date: today, description: '', category: '', amount: '',
    receipt_number: '', paid_to: '', received_from: '', approved_by: '', notes: '',
  };

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<PettyCashRecord | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<PettyCashRecord | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | 'expense' | 'receipt'>('all');
  const [catFilter, setCatFilter] = useState<string>('all');

  const filteredRecords = useMemo(() => {
    return records.filter(r => {
      if (dateFrom || dateTo) { if (!inRange(r.date, dateFrom, dateTo)) return false; }
      if (typeFilter !== 'all' && r.entry_type !== typeFilter) return false;
      if (catFilter !== 'all' && r.category !== catFilter) return false;
      return true;
    });
  }, [records, dateFrom, dateTo, typeFilter, catFilter]);

  // chronological for running balance
  const ledgerRows = useMemo(() => {
    const sorted = [...filteredRecords].sort((a, b) => {
      if (a.date === b.date) return a.created_at.localeCompare(b.created_at);
      return a.date.localeCompare(b.date);
    });
    let bal = 0;
    return sorted.map(r => {
      const amt = Number(r.amount);
      if (r.entry_type === 'receipt') bal += amt; else bal -= amt;
      return { ...r, balance: bal };
    }).reverse(); // newest first for display
  }, [filteredRecords]);

  const totalReceipts = filteredRecords.filter(r => r.entry_type === 'receipt').reduce((s, r) => s + Number(r.amount), 0);
  const totalExpenses = filteredRecords.filter(r => r.entry_type === 'expense').reduce((s, r) => s + Number(r.amount), 0);
  const netBalance = totalReceipts - totalExpenses;

  const openAdd = (type: 'expense' | 'receipt') => {
    const defaultCat = categories.find(c => c.type === type)?.name ?? '';
    setEditing(null);
    setForm({ ...emptyForm, entry_type: type, category: defaultCat });
    setOpen(true);
  };
  const openEdit = (r: PettyCashRecord) => {
    setEditing(r);
    setForm({
      entry_type: r.entry_type,
      date: r.date, description: r.description, category: r.category,
      amount: r.amount.toString(),
      receipt_number: r.receipt_number ?? '',
      paid_to: r.paid_to ?? '', received_from: r.received_from ?? '',
      approved_by: r.approved_by ?? '', notes: r.notes ?? '',
    });
    setOpen(true);
  };
  const close = () => { setOpen(false); setEditing(null); setForm(emptyForm); };

  const submit = () => {
    const payload = {
      entry_type: form.entry_type,
      date: form.date,
      description: form.description,
      category: form.category || 'other',
      amount: Number(form.amount),
      receipt_number: form.receipt_number || null,
      paid_to: form.entry_type === 'expense' ? (form.paid_to || null) : null,
      received_from: form.entry_type === 'receipt' ? (form.received_from || null) : null,
      approved_by: form.approved_by || null,
      notes: form.notes || null,
    };
    if (editing) {
      updateMutation.mutate({ id: editing.id, ...payload }, { onSuccess: close });
    } else {
      addMutation.mutate({ ...payload, created_by: user?.id ?? null }, { onSuccess: close });
    }
  };

  const catOptions = categories.filter(c => c.type === form.entry_type);

  if (isLoading) return <div className="space-y-2 mt-4">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-12" />)}</div>;

  return (
    <div className="space-y-4 mt-4">
      {/* Summary */}
      <div className="grid grid-cols-3 gap-2">
        <div className="bg-success/10 border border-success/30 rounded-lg p-3">
          <p className="text-[10px] uppercase text-muted-foreground">Receipts</p>
          <p className="text-base font-bold text-success">{fmtPKR(totalReceipts)}</p>
        </div>
        <div className="bg-destructive/10 border border-destructive/30 rounded-lg p-3">
          <p className="text-[10px] uppercase text-muted-foreground">Expenses</p>
          <p className="text-base font-bold text-destructive">{fmtPKR(totalExpenses)}</p>
        </div>
        <div className={`border rounded-lg p-3 ${netBalance >= 0 ? 'bg-primary/10 border-primary/30' : 'bg-warning/10 border-warning/30'}`}>
          <p className="text-[10px] uppercase text-muted-foreground">Net Balance</p>
          <p className={`text-base font-bold ${netBalance >= 0 ? 'text-primary' : 'text-warning'}`}>{fmtPKR(netBalance)}</p>
        </div>
      </div>

      <div className="flex flex-wrap justify-between items-center gap-2">
        <p className="text-sm text-muted-foreground">{filteredRecords.length} of {records.length} entries</p>
        <div className="flex gap-2">
          <Button size="sm" variant="outline" className="gap-2 border-success/40 text-success hover:bg-success/10" onClick={() => openAdd('receipt')}>
            <Plus className="w-4 h-4" /> Receipt
          </Button>
          <Button size="sm" className="gap-2" onClick={() => openAdd('expense')}>
            <Plus className="w-4 h-4" /> Expense
          </Button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-end gap-2">
        <div className="flex-1 min-w-[260px]">
          <DateRangeFilter
            from={dateFrom} to={dateTo}
            onFromChange={setDateFrom} onToChange={setDateTo}
            onClear={() => { setDateFrom(''); setDateTo(''); }}
            resultCount={filteredRecords.length} totalCount={records.length}
          />
        </div>
        <Select value={typeFilter} onValueChange={(v: any) => setTypeFilter(v)}>
          <SelectTrigger className="h-9 w-32"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Types</SelectItem>
            <SelectItem value="expense">Expense</SelectItem>
            <SelectItem value="receipt">Receipt</SelectItem>
          </SelectContent>
        </Select>
        <Select value={catFilter} onValueChange={setCatFilter}>
          <SelectTrigger className="h-9 w-36"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Categories</SelectItem>
            {Array.from(new Set(categories.map(c => c.name))).map(n => (
              <SelectItem key={n} value={n}>{n}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button
          variant="outline" size="sm" className="h-9 gap-1.5"
          disabled={ledgerRows.length === 0}
          onClick={() => printReport({
            title: 'Petty Cash Ledger',
            dateFrom, dateTo,
            columns: [
              { header: 'Date' }, { header: 'Type' }, { header: 'Category' },
              { header: 'Description' }, { header: 'Party' },
              { header: 'Debit', align: 'right' }, { header: 'Credit', align: 'right' },
              { header: 'Balance', align: 'right' },
            ],
            rows: [...ledgerRows].reverse().map(r => [
              r.date,
              r.entry_type === 'receipt' ? 'Receipt' : 'Expense',
              r.category,
              r.description,
              (r.entry_type === 'receipt' ? r.received_from : r.paid_to) ?? '—',
              r.entry_type === 'expense' ? Number(r.amount).toLocaleString() : '',
              r.entry_type === 'receipt' ? Number(r.amount).toLocaleString() : '',
              Math.round(r.balance).toLocaleString(),
            ]),
            totalRow: { label: 'Net Balance', value: fmtPKR(netBalance) },
            printedBy: user?.email ?? null,
          })}
        >
          <Printer className="w-4 h-4" /> Print
        </Button>
      </div>

      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Date</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Description</TableHead>
              <TableHead>Party</TableHead>
              <TableHead className="text-right">Debit</TableHead>
              <TableHead className="text-right">Credit</TableHead>
              <TableHead className="text-right">Balance</TableHead>
              <TableHead className="w-20">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {ledgerRows.map(r => (
              <TableRow key={r.id}>
                <TableCell className="text-xs">{r.date}</TableCell>
                <TableCell>
                  <Badge variant="secondary" className={`text-[10px] ${r.entry_type === 'receipt' ? 'bg-success/15 text-success' : 'bg-destructive/15 text-destructive'}`}>
                    {r.entry_type === 'receipt' ? 'Receipt' : 'Expense'}
                  </Badge>
                </TableCell>
                <TableCell><Badge variant="outline" className="text-[10px]">{r.category}</Badge></TableCell>
                <TableCell className="font-medium max-w-[200px] truncate">{r.description}</TableCell>
                <TableCell className="text-muted-foreground text-xs">{(r.entry_type === 'receipt' ? r.received_from : r.paid_to) || '—'}</TableCell>
                <TableCell className="text-right font-mono text-destructive">{r.entry_type === 'expense' ? Number(r.amount).toLocaleString() : ''}</TableCell>
                <TableCell className="text-right font-mono text-success">{r.entry_type === 'receipt' ? Number(r.amount).toLocaleString() : ''}</TableCell>
                <TableCell className={`text-right font-mono font-semibold ${r.balance >= 0 ? '' : 'text-warning'}`}>{Math.round(r.balance).toLocaleString()}</TableCell>
                <TableCell>
                  <div className="flex gap-1">
                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openEdit(r)}>
                      <Pencil className="w-4 h-4" />
                    </Button>
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => setConfirmDelete(r)}>
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
            {ledgerRows.length === 0 && (
              <TableRow><TableCell colSpan={9} className="text-center py-8 text-muted-foreground">{records.length === 0 ? 'No entries yet' : 'No entries match the filters'}</TableCell></TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* Add/Edit Dialog */}
      <Dialog open={open} onOpenChange={o => !o && close()}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{editing ? 'Edit Entry' : form.entry_type === 'receipt' ? 'Add Cash Receipt' : 'Add Expense'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div>
              <Label>Type</Label>
              <Select value={form.entry_type} onValueChange={(v: any) => setForm({ ...form, entry_type: v, category: categories.find(c => c.type === v)?.name ?? '' })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="expense">Expense (Debit)</SelectItem>
                  <SelectItem value="receipt">Cash Receipt (Credit)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div><Label>Date</Label><Input type="date" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} /></div>
            <div><Label>Description *</Label><Input value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><Label>Category</Label>
                <Select value={form.category} onValueChange={v => setForm({ ...form, category: v })}>
                  <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                  <SelectContent>{catOptions.map(c => <SelectItem key={c.id} value={c.name}>{c.name}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div><Label>Amount (PKR) *</Label><Input type="number" value={form.amount} onChange={e => setForm({ ...form, amount: e.target.value })} /></div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div><Label>Receipt / Voucher #</Label><Input value={form.receipt_number} onChange={e => setForm({ ...form, receipt_number: e.target.value })} /></div>
              {form.entry_type === 'expense' ? (
                <div><Label>Paid To</Label><Input value={form.paid_to} onChange={e => setForm({ ...form, paid_to: e.target.value })} /></div>
              ) : (
                <div><Label>Received From</Label><Input value={form.received_from} onChange={e => setForm({ ...form, received_from: e.target.value })} /></div>
              )}
            </div>
            <div><Label>Approved By</Label><Input value={form.approved_by} onChange={e => setForm({ ...form, approved_by: e.target.value })} /></div>
            <div><Label>Notes</Label><Textarea value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} /></div>
          </div>
          <Button onClick={submit} disabled={!form.description || !form.amount || addMutation.isPending || updateMutation.isPending} className="w-full">
            {(addMutation.isPending || updateMutation.isPending) ? 'Saving...' : editing ? 'Save Changes' : `Add ${form.entry_type === 'receipt' ? 'Receipt' : 'Expense'}`}
          </Button>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!confirmDelete} onOpenChange={o => !o && setConfirmDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete entry?</AlertDialogTitle>
            <AlertDialogDescription>
              Permanently delete <span className="font-semibold">{confirmDelete?.description}</span> ({fmtPKR(Number(confirmDelete?.amount ?? 0))}).
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => {
                if (confirmDelete) deleteMutation.mutate(confirmDelete.id);
                setConfirmDelete(null);
              }}
            >Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

/* ─── Expense Analysis ─── */
function AnalysisView() {
  const { data: records = [] } = usePettyCash();
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  const inFilter = useMemo(() => records.filter(r => inRange(r.date, dateFrom, dateTo)), [records, dateFrom, dateTo]);

  const expenseStats = useMemo(() => {
    const exp = inFilter.filter(r => r.entry_type === 'expense');
    const total = exp.reduce((s, r) => s + Number(r.amount), 0);
    const map = new Map<string, { count: number; total: number }>();
    exp.forEach(r => {
      const cur = map.get(r.category) ?? { count: 0, total: 0 };
      cur.count++; cur.total += Number(r.amount);
      map.set(r.category, cur);
    });
    return { total, rows: Array.from(map.entries()).map(([k, v]) => ({ category: k, ...v, percent: total ? (v.total / total) * 100 : 0 })).sort((a, b) => b.total - a.total) };
  }, [inFilter]);

  const receiptStats = useMemo(() => {
    const rec = inFilter.filter(r => r.entry_type === 'receipt');
    const total = rec.reduce((s, r) => s + Number(r.amount), 0);
    const map = new Map<string, { count: number; total: number }>();
    rec.forEach(r => {
      const cur = map.get(r.category) ?? { count: 0, total: 0 };
      cur.count++; cur.total += Number(r.amount);
      map.set(r.category, cur);
    });
    return { total, rows: Array.from(map.entries()).map(([k, v]) => ({ category: k, ...v })).sort((a, b) => b.total - a.total) };
  }, [inFilter]);

  return (
    <div className="space-y-4 mt-4">
      <DateRangeFilter
        from={dateFrom} to={dateTo}
        onFromChange={setDateFrom} onToChange={setDateTo}
        onClear={() => { setDateFrom(''); setDateTo(''); }}
        resultCount={inFilter.length} totalCount={records.length}
      />

      <div className="rounded-xl border bg-card overflow-hidden">
        <div className="p-3 border-b bg-muted/30 flex justify-between items-center">
          <h3 className="font-semibold text-sm">Expenses by Category</h3>
          <span className="text-xs text-muted-foreground">Total: <span className="font-semibold text-foreground">{fmtPKR(expenseStats.total)}</span></span>
        </div>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Category</TableHead>
              <TableHead className="text-right">Entries</TableHead>
              <TableHead className="text-right">Amount</TableHead>
              <TableHead className="w-[40%]">Share</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {expenseStats.rows.map(r => (
              <TableRow key={r.category}>
                <TableCell><Badge variant="outline">{r.category}</Badge></TableCell>
                <TableCell className="text-right text-xs">{r.count}</TableCell>
                <TableCell className="text-right font-mono">{fmtPKR(r.total)}</TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                      <div className="h-full bg-destructive" style={{ width: `${r.percent}%` }} />
                    </div>
                    <span className="text-xs text-muted-foreground w-10 text-right">{r.percent.toFixed(0)}%</span>
                  </div>
                </TableCell>
              </TableRow>
            ))}
            {expenseStats.rows.length === 0 && (
              <TableRow><TableCell colSpan={4} className="text-center py-6 text-muted-foreground">No expenses in this range</TableCell></TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <div className="rounded-xl border bg-card overflow-hidden">
        <div className="p-3 border-b bg-muted/30 flex justify-between items-center">
          <h3 className="font-semibold text-sm">Receipts by Category</h3>
          <span className="text-xs text-muted-foreground">Total: <span className="font-semibold text-foreground">{fmtPKR(receiptStats.total)}</span></span>
        </div>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Category</TableHead>
              <TableHead className="text-right">Entries</TableHead>
              <TableHead className="text-right">Amount</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {receiptStats.rows.map(r => (
              <TableRow key={r.category}>
                <TableCell><Badge variant="outline">{r.category}</Badge></TableCell>
                <TableCell className="text-right text-xs">{r.count}</TableCell>
                <TableCell className="text-right font-mono text-success">{fmtPKR(r.total)}</TableCell>
              </TableRow>
            ))}
            {receiptStats.rows.length === 0 && (
              <TableRow><TableCell colSpan={3} className="text-center py-6 text-muted-foreground">No receipts in this range</TableCell></TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

/* ─── Categories Master ─── */
function PettyCashCategoriesTab() {
  const { data: categories = [], isLoading } = usePettyCashCategories();
  const upsert = useUpsertPettyCashCategory();
  const del = useDeletePettyCashCategory();

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<PettyCashCategory | null>(null);
  const [confirmDel, setConfirmDel] = useState<PettyCashCategory | null>(null);
  const [form, setForm] = useState<{ name: string; type: 'expense' | 'receipt'; sort_order: number }>({ name: '', type: 'expense', sort_order: 0 });

  const openAdd = () => { setEditing(null); setForm({ name: '', type: 'expense', sort_order: categories.length + 1 }); setOpen(true); };
  const openEdit = (c: PettyCashCategory) => { setEditing(c); setForm({ name: c.name, type: c.type, sort_order: c.sort_order }); setOpen(true); };

  const submit = () => {
    if (!form.name.trim()) return;
    upsert.mutate(
      editing ? { id: editing.id, ...form, name: form.name.trim() } : { ...form, name: form.name.trim() },
      { onSuccess: () => setOpen(false) }
    );
  };

  if (isLoading) return <div className="space-y-2 mt-4">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-12" />)}</div>;

  return (
    <div className="space-y-4 mt-4">
      <div className="flex justify-between items-center">
        <p className="text-sm text-muted-foreground">{categories.length} categories</p>
        <Button size="sm" className="gap-2" onClick={openAdd}><Plus className="w-4 h-4" /> Add Category</Button>
      </div>

      <div className="bg-card rounded-xl shadow-card overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-16">#</TableHead>
              <TableHead>Name</TableHead>
              <TableHead>Type</TableHead>
              <TableHead className="w-24">Active</TableHead>
              <TableHead className="w-32 text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {categories.map(c => (
              <TableRow key={c.id}>
                <TableCell className="text-muted-foreground">{c.sort_order}</TableCell>
                <TableCell className="font-medium">{c.name}</TableCell>
                <TableCell>
                  <Badge variant="secondary" className={`text-[10px] ${c.type === 'receipt' ? 'bg-success/15 text-success' : 'bg-destructive/15 text-destructive'}`}>
                    {c.type}
                  </Badge>
                </TableCell>
                <TableCell>
                  <Switch checked={c.is_active} onCheckedChange={(v) => upsert.mutate({ id: c.id, is_active: v })} />
                </TableCell>
                <TableCell className="text-right">
                  <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => openEdit(c)}><Pencil className="w-3.5 h-3.5" /></Button>
                  <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive" onClick={() => setConfirmDel(c)}><Trash2 className="w-3.5 h-3.5" /></Button>
                </TableCell>
              </TableRow>
            ))}
            {categories.length === 0 && (
              <TableRow><TableCell colSpan={5} className="text-center py-8 text-muted-foreground">No categories yet</TableCell></TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>{editing ? 'Edit Category' : 'Add Category'}</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div><Label>Name *</Label><Input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} /></div>
            <div>
              <Label>Type</Label>
              <Select value={form.type} onValueChange={(v: any) => setForm({ ...form, type: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="expense">Expense</SelectItem>
                  <SelectItem value="receipt">Receipt</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div><Label>Sort Order</Label><Input type="number" value={form.sort_order} onChange={e => setForm({ ...form, sort_order: Number(e.target.value) })} /></div>
          </div>
          <Button onClick={submit} disabled={!form.name.trim() || upsert.isPending} className="w-full">
            {upsert.isPending ? 'Saving...' : editing ? 'Save Changes' : 'Add Category'}
          </Button>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!confirmDel} onOpenChange={o => !o && setConfirmDel(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete category?</AlertDialogTitle>
            <AlertDialogDescription>
              Remove <span className="font-semibold">{confirmDel?.name}</span>? Existing entries keep their category label.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => { if (confirmDel) del.mutate(confirmDel.id); setConfirmDel(null); }}
            >Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}


/* ─── Areas Master Tab ─── */
function AreasMasterTab() {
  const { data: areas = [], isLoading } = useCleaningAreas();
  const addMutation = useAddCleaningArea();
  const updateMutation = useUpdateCleaningArea();
  const deleteMutation = useDeleteCleaningArea();

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<CleaningArea | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<CleaningArea | null>(null);
  const [form, setForm] = useState({ name: '', sort_order: 0 });

  const openAdd = () => { setEditing(null); setForm({ name: '', sort_order: areas.length + 1 }); setOpen(true); };
  const openEdit = (a: CleaningArea) => { setEditing(a); setForm({ name: a.name, sort_order: a.sort_order ?? 0 }); setOpen(true); };

  const handleSubmit = () => {
    if (!form.name.trim()) return;
    if (editing) {
      updateMutation.mutate(
        { id: editing.id, name: form.name.trim(), sort_order: form.sort_order },
        { onSuccess: () => { setOpen(false); setEditing(null); } }
      );
    } else {
      addMutation.mutate(
        { name: form.name, sort_order: form.sort_order },
        { onSuccess: () => setOpen(false) }
      );
    }
  };

  if (isLoading) return <div className="space-y-2 mt-4">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-12" />)}</div>;

  return (
    <div className="space-y-4 mt-4">
      <div className="flex justify-between items-center">
        <p className="text-sm text-muted-foreground">{areas.length} areas · used in cleaning reports</p>
        <Button size="sm" className="gap-2" onClick={openAdd}><Plus className="w-4 h-4" /> Add Area</Button>
      </div>

      <div className="bg-card rounded-xl shadow-card overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-16">#</TableHead>
              <TableHead>Area Name</TableHead>
              <TableHead className="w-24">Status</TableHead>
              <TableHead className="w-32 text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {areas.map(a => (
              <TableRow key={a.id}>
                <TableCell className="text-muted-foreground">{a.sort_order}</TableCell>
                <TableCell className="font-medium">{a.name}</TableCell>
                <TableCell>
                  <Switch
                    checked={a.is_active}
                    onCheckedChange={(checked) => updateMutation.mutate({ id: a.id, is_active: checked })}
                  />
                </TableCell>
                <TableCell className="text-right">
                  <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => openEdit(a)}>
                    <Pencil className="w-3.5 h-3.5" />
                  </Button>
                  <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive" onClick={() => setConfirmDelete(a)}>
                    <Trash2 className="w-3.5 h-3.5" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
            {areas.length === 0 && (
              <TableRow><TableCell colSpan={4} className="text-center py-8 text-muted-foreground">No areas defined yet</TableCell></TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>{editing ? 'Edit Area' : 'Add Area'}</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div><Label>Area Name *</Label>
              <Input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="e.g., Library" />
            </div>
            <div><Label>Sort Order</Label>
              <Input type="number" value={form.sort_order} onChange={e => setForm({ ...form, sort_order: Number(e.target.value) })} />
            </div>
            <Button onClick={handleSubmit} disabled={!form.name.trim() || addMutation.isPending || updateMutation.isPending} className="w-full">
              {(addMutation.isPending || updateMutation.isPending) ? 'Saving...' : editing ? 'Update' : 'Add Area'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!confirmDelete} onOpenChange={(o) => !o && setConfirmDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete area?</AlertDialogTitle>
            <AlertDialogDescription>
              Remove <span className="font-semibold">{confirmDelete?.name}</span>. Existing cleaning reports keep their saved area name.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => { if (confirmDelete) { deleteMutation.mutate(confirmDelete.id); setConfirmDelete(null); } }}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
