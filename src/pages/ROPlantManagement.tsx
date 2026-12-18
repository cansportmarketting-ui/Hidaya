import { useState, useMemo } from 'react';
import { format, startOfMonth, endOfMonth, parseISO } from 'date-fns';
import { Droplets, Plus, Trash2, DollarSign, TrendingUp, TrendingDown, Printer, FileBarChart } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import StatCard from '@/components/StatCard';
import {
  useROPlantSales, useAddROPlantSale, useDeleteROPlantSale,
  useROPlantExpenses, useAddROPlantExpense, useDeleteROPlantExpense,
} from '@/hooks/useROPlant';

const EXPENSE_CATEGORIES = ['Filter Change', 'Electricity', 'Repair', 'Chemical', 'Other'];

export default function ROPlantManagement() {
  const { data: sales = [], isLoading: loadingSales } = useROPlantSales();
  const { data: expenses = [], isLoading: loadingExpenses } = useROPlantExpenses();
  const addSale = useAddROPlantSale();
  const deleteSale = useDeleteROPlantSale();
  const addExpense = useAddROPlantExpense();
  const deleteExpense = useDeleteROPlantExpense();

  const [saleOpen, setSaleOpen] = useState(false);
  const [expenseOpen, setExpenseOpen] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState('all');

  // Sale form
  const [saleForm, setSaleForm] = useState({ customer_name: '', gallons_sold: '', rate_per_gallon: '', payment_status: 'paid', notes: '', date: format(new Date(), 'yyyy-MM-dd') });
  // Expense form
  const [expenseForm, setExpenseForm] = useState({ category: 'Other', description: '', amount: '', vendor: '', notes: '', date: format(new Date(), 'yyyy-MM-dd') });

  const now = new Date();
  const monthStart = startOfMonth(now);
  const monthEnd = endOfMonth(now);

  const stats = useMemo(() => {
    const monthSales = sales.filter(s => { const d = new Date(s.date); return d >= monthStart && d <= monthEnd; });
    const monthExpenses = expenses.filter(e => { const d = new Date(e.date); return d >= monthStart && d <= monthEnd; });
    const totalRevenue = monthSales.reduce((sum, s) => sum + Number(s.total_amount), 0);
    const totalExpenses = monthExpenses.reduce((sum, e) => sum + Number(e.amount), 0);
    const totalGallons = monthSales.reduce((sum, s) => sum + Number(s.gallons_sold), 0);
    return { totalRevenue, totalExpenses, netProfit: totalRevenue - totalExpenses, totalGallons };
  }, [sales, expenses, monthStart, monthEnd]);

  const filteredExpenses = categoryFilter === 'all' ? expenses : expenses.filter(e => e.category === categoryFilter);

  const handleAddSale = () => {
    const gallons = parseFloat(saleForm.gallons_sold) || 0;
    const rate = parseFloat(saleForm.rate_per_gallon) || 0;
    addSale.mutate({
      customer_name: saleForm.customer_name,
      gallons_sold: gallons,
      rate_per_gallon: rate,
      total_amount: gallons * rate,
      payment_status: saleForm.payment_status,
      notes: saleForm.notes || null,
      date: saleForm.date,
    }, {
      onSuccess: () => {
        setSaleOpen(false);
        setSaleForm({ customer_name: '', gallons_sold: '', rate_per_gallon: '', payment_status: 'paid', notes: '', date: format(new Date(), 'yyyy-MM-dd') });
      }
    });
  };

  const handleAddExpense = () => {
    addExpense.mutate({
      category: expenseForm.category,
      description: expenseForm.description,
      amount: parseFloat(expenseForm.amount) || 0,
      vendor: expenseForm.vendor || null,
      notes: expenseForm.notes || null,
      date: expenseForm.date,
    }, {
      onSuccess: () => {
        setExpenseOpen(false);
        setExpenseForm({ category: 'Other', description: '', amount: '', vendor: '', notes: '', date: format(new Date(), 'yyyy-MM-dd') });
      }
    });
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
            <Droplets className="w-6 h-6 text-primary" /> RO Plant Management
          </h1>
          <p className="text-sm text-muted-foreground mt-1">Track water sales & operational expenses</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard label="Revenue (This Month)" value={`₨${stats.totalRevenue.toLocaleString()}`} icon={DollarSign} variant="primary" />
        <StatCard label="Expenses (This Month)" value={`₨${stats.totalExpenses.toLocaleString()}`} icon={TrendingDown} variant="accent" />
        <StatCard label="Net Profit" value={`₨${stats.netProfit.toLocaleString()}`} icon={TrendingUp} variant="success" />
        <StatCard label="Gallons Sold" value={stats.totalGallons.toLocaleString()} icon={Droplets} variant="info" />
      </div>

      <Tabs defaultValue="sales">
        <TabsList>
          <TabsTrigger value="sales">Sales</TabsTrigger>
          <TabsTrigger value="expenses">Expenses</TabsTrigger>
          <TabsTrigger value="reports">Monthly Reports</TabsTrigger>
        </TabsList>

        {/* SALES TAB */}
        <TabsContent value="sales" className="space-y-4">
          <div className="flex justify-end">
            <Dialog open={saleOpen} onOpenChange={setSaleOpen}>
              <DialogTrigger asChild>
                <Button size="sm"><Plus className="w-4 h-4 mr-1" /> Add Sale</Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader><DialogTitle>Record Water Sale</DialogTitle></DialogHeader>
                <div className="space-y-3">
                  <div><Label>Date</Label><Input type="date" value={saleForm.date} onChange={e => setSaleForm({ ...saleForm, date: e.target.value })} /></div>
                  <div><Label>Customer Name</Label><Input value={saleForm.customer_name} onChange={e => setSaleForm({ ...saleForm, customer_name: e.target.value })} /></div>
                  <div className="grid grid-cols-2 gap-3">
                    <div><Label>Gallons Sold</Label><Input type="number" value={saleForm.gallons_sold} onChange={e => setSaleForm({ ...saleForm, gallons_sold: e.target.value })} /></div>
                    <div><Label>Rate/Gallon (₨)</Label><Input type="number" value={saleForm.rate_per_gallon} onChange={e => setSaleForm({ ...saleForm, rate_per_gallon: e.target.value })} /></div>
                  </div>
                  <div>
                    <Label>Payment Status</Label>
                    <Select value={saleForm.payment_status} onValueChange={v => setSaleForm({ ...saleForm, payment_status: v })}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="paid">Paid</SelectItem>
                        <SelectItem value="pending">Pending</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div><Label>Notes</Label><Textarea value={saleForm.notes} onChange={e => setSaleForm({ ...saleForm, notes: e.target.value })} /></div>
                  <Button onClick={handleAddSale} disabled={addSale.isPending} className="w-full">Save Sale</Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          <div className="bg-card rounded-xl border border-border overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Gallons</TableHead>
                  <TableHead>Rate</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loadingSales ? (
                  <TableRow><TableCell colSpan={7} className="text-center py-8 text-muted-foreground">Loading...</TableCell></TableRow>
                ) : sales.length === 0 ? (
                  <TableRow><TableCell colSpan={7} className="text-center py-8 text-muted-foreground">No sales recorded yet</TableCell></TableRow>
                ) : sales.map(s => (
                  <TableRow key={s.id}>
                    <TableCell className="whitespace-nowrap">{format(new Date(s.date), 'dd MMM yyyy')}</TableCell>
                    <TableCell className="font-medium">{s.customer_name}</TableCell>
                    <TableCell>{Number(s.gallons_sold)}</TableCell>
                    <TableCell>₨{Number(s.rate_per_gallon)}</TableCell>
                    <TableCell className="font-semibold">₨{Number(s.total_amount).toLocaleString()}</TableCell>
                    <TableCell>
                      <Badge variant={s.payment_status === 'paid' ? 'default' : 'secondary'}>
                        {s.payment_status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Button variant="ghost" size="icon" onClick={() => deleteSale.mutate(s.id)}>
                        <Trash2 className="w-4 h-4 text-destructive" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </TabsContent>

        {/* EXPENSES TAB */}
        <TabsContent value="expenses" className="space-y-4">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger className="w-48"><SelectValue placeholder="Filter by category" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {EXPENSE_CATEGORIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
              </SelectContent>
            </Select>
            <Dialog open={expenseOpen} onOpenChange={setExpenseOpen}>
              <DialogTrigger asChild>
                <Button size="sm"><Plus className="w-4 h-4 mr-1" /> Add Expense</Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader><DialogTitle>Record Expense</DialogTitle></DialogHeader>
                <div className="space-y-3">
                  <div><Label>Date</Label><Input type="date" value={expenseForm.date} onChange={e => setExpenseForm({ ...expenseForm, date: e.target.value })} /></div>
                  <div>
                    <Label>Category</Label>
                    <Select value={expenseForm.category} onValueChange={v => setExpenseForm({ ...expenseForm, category: v })}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {EXPENSE_CATEGORIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div><Label>Description</Label><Input value={expenseForm.description} onChange={e => setExpenseForm({ ...expenseForm, description: e.target.value })} /></div>
                  <div className="grid grid-cols-2 gap-3">
                    <div><Label>Amount (₨)</Label><Input type="number" value={expenseForm.amount} onChange={e => setExpenseForm({ ...expenseForm, amount: e.target.value })} /></div>
                    <div><Label>Vendor</Label><Input value={expenseForm.vendor} onChange={e => setExpenseForm({ ...expenseForm, vendor: e.target.value })} /></div>
                  </div>
                  <div><Label>Notes</Label><Textarea value={expenseForm.notes} onChange={e => setExpenseForm({ ...expenseForm, notes: e.target.value })} /></div>
                  <Button onClick={handleAddExpense} disabled={addExpense.isPending} className="w-full">Save Expense</Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          <div className="bg-card rounded-xl border border-border overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Vendor</TableHead>
                  <TableHead></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loadingExpenses ? (
                  <TableRow><TableCell colSpan={6} className="text-center py-8 text-muted-foreground">Loading...</TableCell></TableRow>
                ) : filteredExpenses.length === 0 ? (
                  <TableRow><TableCell colSpan={6} className="text-center py-8 text-muted-foreground">No expenses recorded yet</TableCell></TableRow>
                ) : filteredExpenses.map(e => (
                  <TableRow key={e.id}>
                    <TableCell className="whitespace-nowrap">{format(new Date(e.date), 'dd MMM yyyy')}</TableCell>
                    <TableCell><Badge variant="outline">{e.category}</Badge></TableCell>
                    <TableCell>{e.description}</TableCell>
                    <TableCell className="font-semibold">₨{Number(e.amount).toLocaleString()}</TableCell>
                    <TableCell>{e.vendor || '—'}</TableCell>
                    <TableCell>
                      <Button variant="ghost" size="icon" onClick={() => deleteExpense.mutate(e.id)}>
                        <Trash2 className="w-4 h-4 text-destructive" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </TabsContent>
        <TabsContent value="reports">
          <MonthlyReportsTab sales={sales} expenses={expenses} />
        </TabsContent>
      </Tabs>
    </div>
  );
}

interface ReportRow { date: string; [k: string]: any }

function MonthlyReportsTab({ sales, expenses }: { sales: any[]; expenses: any[] }) {
  const now = new Date();
  const [month, setMonth] = useState(format(now, 'yyyy-MM'));
  const [reportType, setReportType] = useState<'sales' | 'expenses' | 'summary'>('summary');

  const { monthSales, monthExpenses, totals } = useMemo(() => {
    const [y, m] = month.split('-').map(Number);
    const start = startOfMonth(new Date(y, m - 1, 1));
    const end = endOfMonth(start);
    const ms = sales.filter(s => { const d = parseISO(s.date); return d >= start && d <= end; })
      .sort((a, b) => a.date.localeCompare(b.date));
    const me = expenses.filter(e => { const d = parseISO(e.date); return d >= start && d <= end; })
      .sort((a, b) => a.date.localeCompare(b.date));
    const totalRevenue = ms.reduce((s, x) => s + Number(x.total_amount), 0);
    const totalGallons = ms.reduce((s, x) => s + Number(x.gallons_sold), 0);
    const totalExpenses = me.reduce((s, x) => s + Number(x.amount), 0);
    const paid = ms.filter(s => s.payment_status === 'paid').reduce((s, x) => s + Number(x.total_amount), 0);
    const pending = totalRevenue - paid;
    const expenseByCategory: Record<string, number> = {};
    me.forEach(e => { expenseByCategory[e.category] = (expenseByCategory[e.category] || 0) + Number(e.amount); });
    return {
      monthSales: ms,
      monthExpenses: me,
      totals: { totalRevenue, totalGallons, totalExpenses, netProfit: totalRevenue - totalExpenses, paid, pending, expenseByCategory },
    };
  }, [sales, expenses, month]);

  const monthLabel = format(new Date(month + '-01'), 'MMMM yyyy');

  const handlePrint = () => {
    const w = window.open('', '_blank');
    if (!w) return;
    const fmtPKR = (n: number) => '₨' + Math.round(n).toLocaleString();
    const salesRows = monthSales.map(s => `
      <tr>
        <td>${format(parseISO(s.date), 'dd MMM')}</td>
        <td>${s.customer_name}</td>
        <td style="text-align:right">${Number(s.gallons_sold)}</td>
        <td style="text-align:right">${fmtPKR(Number(s.rate_per_gallon))}</td>
        <td style="text-align:right">${fmtPKR(Number(s.total_amount))}</td>
        <td>${s.payment_status}</td>
      </tr>`).join('');
    const expenseRows = monthExpenses.map(e => `
      <tr>
        <td>${format(parseISO(e.date), 'dd MMM')}</td>
        <td>${e.category}</td>
        <td>${e.description}</td>
        <td>${e.vendor || '—'}</td>
        <td style="text-align:right">${fmtPKR(Number(e.amount))}</td>
      </tr>`).join('');
    const catRows = Object.entries(totals.expenseByCategory).map(([c, a]) => `
      <tr><td>${c}</td><td style="text-align:right">${fmtPKR(a as number)}</td></tr>`).join('');

    const showSales = reportType === 'sales' || reportType === 'summary';
    const showExpenses = reportType === 'expenses' || reportType === 'summary';

    w.document.write(`
      <html><head><title>RO Plant Report - ${monthLabel}</title>
      <style>
        body { font-family: 'Segoe UI', Arial, sans-serif; padding: 24px; color: #1a1a1a; }
        h1 { color: #047857; margin: 0; font-size: 22px; }
        h2 { color: #047857; border-bottom: 2px solid #047857; padding-bottom: 4px; margin-top: 24px; font-size: 16px; }
        .header { display:flex; justify-content:space-between; align-items:center; border-bottom:3px double #047857; padding-bottom:12px; margin-bottom:16px; }
        .meta { color: #555; font-size: 12px; }
        table { width: 100%; border-collapse: collapse; margin-top: 8px; font-size: 12px; }
        th { background: #047857; color: white; padding: 6px 8px; text-align: left; }
        td { padding: 6px 8px; border-bottom: 1px solid #e5e7eb; }
        tr:nth-child(even) { background: #f9fafb; }
        .summary-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin: 12px 0; }
        .stat { background: #f0fdf4; border-left: 4px solid #047857; padding: 10px; }
        .stat .label { font-size: 11px; color: #555; }
        .stat .value { font-size: 16px; font-weight: bold; color: #047857; }
        tfoot td { font-weight: bold; background: #f0fdf4; }
        @media print { body { padding: 0; } }
      </style></head><body>
        <div class="header">
          <div>
            <h1>Hidayah Education Academy</h1>
            <div class="meta">RO Plant Monthly Report — ${monthLabel}</div>
          </div>
          <div class="meta">Generated: ${format(new Date(), 'dd MMM yyyy HH:mm')}</div>
        </div>

        <div class="summary-grid">
          <div class="stat"><div class="label">Total Revenue</div><div class="value">${fmtPKR(totals.totalRevenue)}</div></div>
          <div class="stat"><div class="label">Total Expenses</div><div class="value">${fmtPKR(totals.totalExpenses)}</div></div>
          <div class="stat"><div class="label">Net Profit</div><div class="value">${fmtPKR(totals.netProfit)}</div></div>
          <div class="stat"><div class="label">Gallons Sold</div><div class="value">${totals.totalGallons.toLocaleString()}</div></div>
        </div>

        ${showSales ? `
          <h2>Sales (${monthSales.length})</h2>
          <table>
            <thead><tr><th>Date</th><th>Customer</th><th style="text-align:right">Gallons</th><th style="text-align:right">Rate</th><th style="text-align:right">Amount</th><th>Status</th></tr></thead>
            <tbody>${salesRows || '<tr><td colspan="6" style="text-align:center;padding:16px">No sales</td></tr>'}</tbody>
            <tfoot><tr><td colspan="2">Total</td><td style="text-align:right">${totals.totalGallons}</td><td></td><td style="text-align:right">${fmtPKR(totals.totalRevenue)}</td><td>Paid: ${fmtPKR(totals.paid)} / Pending: ${fmtPKR(totals.pending)}</td></tr></tfoot>
          </table>` : ''}

        ${showExpenses ? `
          <h2>Expenses (${monthExpenses.length})</h2>
          <table>
            <thead><tr><th>Date</th><th>Category</th><th>Description</th><th>Vendor</th><th style="text-align:right">Amount</th></tr></thead>
            <tbody>${expenseRows || '<tr><td colspan="5" style="text-align:center;padding:16px">No expenses</td></tr>'}</tbody>
            <tfoot><tr><td colspan="4">Total</td><td style="text-align:right">${fmtPKR(totals.totalExpenses)}</td></tr></tfoot>
          </table>
          ${catRows ? `<h2>Expense by Category</h2>
          <table>
            <thead><tr><th>Category</th><th style="text-align:right">Amount</th></tr></thead>
            <tbody>${catRows}</tbody>
          </table>` : ''}
        ` : ''}

        <script>window.onload = () => { window.print(); };</script>
      </body></html>
    `);
    w.document.close();
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end gap-3 bg-card border border-border rounded-xl p-4">
        <div>
          <Label>Month</Label>
          <Input type="month" value={month} onChange={e => setMonth(e.target.value)} className="w-44" />
        </div>
        <div>
          <Label>Report Type</Label>
          <Select value={reportType} onValueChange={(v: any) => setReportType(v)}>
            <SelectTrigger className="w-44"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="summary">Summary (Both)</SelectItem>
              <SelectItem value="sales">Sales Only</SelectItem>
              <SelectItem value="expenses">Expenses Only</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <Button onClick={handlePrint} className="ml-auto">
          <Printer className="w-4 h-4 mr-2" /> Print Report
        </Button>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard label={`Revenue (${monthLabel})`} value={`₨${totals.totalRevenue.toLocaleString()}`} icon={DollarSign} variant="primary" />
        <StatCard label="Expenses" value={`₨${totals.totalExpenses.toLocaleString()}`} icon={TrendingDown} variant="accent" />
        <StatCard label="Net Profit" value={`₨${totals.netProfit.toLocaleString()}`} icon={TrendingUp} variant="success" />
        <StatCard label="Gallons" value={totals.totalGallons.toLocaleString()} icon={Droplets} variant="info" />
      </div>

      {(reportType === 'sales' || reportType === 'summary') && (
        <div className="bg-card rounded-xl border border-border overflow-hidden">
          <div className="px-4 py-3 border-b border-border flex items-center gap-2 bg-muted/30">
            <FileBarChart className="w-4 h-4 text-primary" />
            <h3 className="font-semibold text-sm">Sales Detail — {monthSales.length} record(s)</h3>
            <span className="ml-auto text-xs text-muted-foreground">Paid: ₨{totals.paid.toLocaleString()} • Pending: ₨{totals.pending.toLocaleString()}</span>
          </div>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead><TableHead>Customer</TableHead>
                <TableHead className="text-right">Gallons</TableHead>
                <TableHead className="text-right">Rate</TableHead>
                <TableHead className="text-right">Amount</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {monthSales.length === 0 ? (
                <TableRow><TableCell colSpan={6} className="text-center text-muted-foreground py-6">No sales this month</TableCell></TableRow>
              ) : monthSales.map(s => (
                <TableRow key={s.id}>
                  <TableCell className="whitespace-nowrap">{format(parseISO(s.date), 'dd MMM')}</TableCell>
                  <TableCell>{s.customer_name}</TableCell>
                  <TableCell className="text-right">{Number(s.gallons_sold)}</TableCell>
                  <TableCell className="text-right">₨{Number(s.rate_per_gallon)}</TableCell>
                  <TableCell className="text-right font-semibold">₨{Number(s.total_amount).toLocaleString()}</TableCell>
                  <TableCell><Badge variant={s.payment_status === 'paid' ? 'default' : 'secondary'}>{s.payment_status}</Badge></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      {(reportType === 'expenses' || reportType === 'summary') && (
        <div className="bg-card rounded-xl border border-border overflow-hidden">
          <div className="px-4 py-3 border-b border-border flex items-center gap-2 bg-muted/30">
            <FileBarChart className="w-4 h-4 text-primary" />
            <h3 className="font-semibold text-sm">Expenses Detail — {monthExpenses.length} record(s)</h3>
          </div>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead><TableHead>Category</TableHead>
                <TableHead>Description</TableHead><TableHead>Vendor</TableHead>
                <TableHead className="text-right">Amount</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {monthExpenses.length === 0 ? (
                <TableRow><TableCell colSpan={5} className="text-center text-muted-foreground py-6">No expenses this month</TableCell></TableRow>
              ) : monthExpenses.map(e => (
                <TableRow key={e.id}>
                  <TableCell className="whitespace-nowrap">{format(parseISO(e.date), 'dd MMM')}</TableCell>
                  <TableCell><Badge variant="outline">{e.category}</Badge></TableCell>
                  <TableCell>{e.description}</TableCell>
                  <TableCell>{e.vendor || '—'}</TableCell>
                  <TableCell className="text-right font-semibold">₨{Number(e.amount).toLocaleString()}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          {Object.keys(totals.expenseByCategory).length > 0 && (
            <div className="px-4 py-3 border-t border-border bg-muted/20 flex flex-wrap gap-2">
              {Object.entries(totals.expenseByCategory).map(([c, a]) => (
                <Badge key={c} variant="secondary" className="text-xs">{c}: ₨{(a as number).toLocaleString()}</Badge>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
