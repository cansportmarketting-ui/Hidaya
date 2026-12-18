import {
  Users, UserCheck, CalendarCheck, FileText, GraduationCap, BookOpen, Trophy, BarChart3,
  Droplets, Wallet, Landmark, ShieldCheck, FolderKanban, Clock, AlertCircle, TrendingUp,
  ClipboardList, Sparkles, Activity, CalendarIcon, MessageSquare, Star,
} from 'lucide-react';
import StatCard from '@/components/StatCard';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { format, startOfMonth, endOfMonth, subDays } from 'date-fns';
import { Link } from 'react-router-dom';
import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { cn } from '@/lib/utils';

const ratingLabels = ['', 'Needs Improvement', 'Below Average', 'Average', 'Good', 'Excellent'];

function useAdminDashboard(selectedDate: Date) {
  const today = format(selectedDate, 'yyyy-MM-dd');
  const monthStart = format(startOfMonth(selectedDate), 'yyyy-MM-dd');
  const monthEnd = format(endOfMonth(selectedDate), 'yyyy-MM-dd');
  const weekStart = format(subDays(selectedDate, 6), 'yyyy-MM-dd');

  return useQuery({
    queryKey: ['admin-dashboard', today],
    queryFn: async () => {

      const c = (head = true) => ({ count: 'exact' as const, head });
      const [
        students, activeStudents, teachers, classes,
        attToday, staffAttToday, logsToday, lessonsToday,
        attWeek,
        hifzMonth, nazraMonth, seeratMonth, duaMonth, hadeesMonth, booksMonth, assessMonth,
        roSalesMonth, roExpMonth, pettyMonth,
        centerMonth, trainingMonth, trainingPending,
        projects, executionsMonth,
        promPending, assetsCount, cleaningToday,
        recentLogs, recentActivities,
        feedbackMonth, recentFeedback,
      ] = await Promise.all([
        supabase.from('students').select('id', c()),
        supabase.from('students').select('id', c()).eq('status', 'active'),
        supabase.from('teachers').select('id', c()).eq('status', 'active'),
        supabase.from('classes').select('id', c()),
        supabase.from('attendance').select('status').eq('date', today),
        supabase.from('staff_attendance').select('status').eq('date', today),
        supabase.from('daily_logs').select('id', c()).eq('date', today),
        supabase.from('lesson_plans').select('id', c()).eq('week_start_date', today),
        supabase.from('attendance').select('date,status').gte('date', weekStart).lte('date', today),
        supabase.from('hifz_tracking').select('id', c()).gte('completed_on', monthStart).lte('completed_on', monthEnd),
        supabase.from('nazra_tracking').select('id', c()).gte('date', monthStart).lte('date', monthEnd),
        supabase.from('seerat_progress').select('id', c()).eq('completed', true).gte('completed_on', monthStart).lte('completed_on', monthEnd),
        supabase.from('dua_tracking').select('id', c()).eq('memorized', true).gte('tested_on', monthStart).lte('tested_on', monthEnd),
        supabase.from('hadees_tracking').select('id', c()).eq('memorized', true).gte('tested_on', monthStart).lte('tested_on', monthEnd),
        supabase.from('book_reading_logs').select('id', c()).gte('finish_date', monthStart).lte('finish_date', monthEnd),
        supabase.from('academic_assessments').select('obtained_marks,total_marks').gte('date', monthStart).lte('date', monthEnd),
        supabase.from('ro_plant_sales').select('total_amount,gallons_sold').gte('date', monthStart).lte('date', monthEnd),
        supabase.from('ro_plant_expenses').select('amount').gte('date', monthStart).lte('date', monthEnd),
        supabase.from('petty_cash').select('amount,entry_type').gte('date', monthStart).lte('date', monthEnd),
        supabase.from('center_activities').select('id', c()).gte('date', monthStart).lte('date', monthEnd),
        supabase.from('training_sessions').select('id', c()).gte('date', monthStart).lte('date', monthEnd),
        supabase.from('training_assignments').select('id', c()).neq('status', 'completed'),
        supabase.from('pbl_projects' as any).select('id', c()).eq('is_active', true),
        supabase.from('pbl_executions' as any).select('id', c()).gte('start_date', monthStart).lte('start_date', monthEnd),
        supabase.from('student_promotions').select('id', c()).eq('status', 'pending'),
        supabase.from('assets').select('quantity'),
        supabase.from('cleaning_reports').select('id', c()).eq('date', today),
        supabase.from('daily_logs').select('id,subject,topic,rating,date,students(full_name),teachers(name)').order('created_at', { ascending: false }).limit(6),
        supabase.from('center_activities').select('id,activity_type,topic,date,attendees_count').order('date', { ascending: false }).limit(4),
        supabase.from('feedback').select('rating,status,category,created_at').gte('created_at', `${monthStart}T00:00:00`).lte('created_at', `${monthEnd}T23:59:59`),
        supabase.from('feedback').select('id,category,rating,status,comment,created_at').order('created_at', { ascending: false }).limit(5),
      ]);

      const todayAtt = (attToday.data ?? []).filter((a: any) => a.date === today || true);
      const todayAttFiltered = (attToday.data ?? []);
      const presentToday = todayAttFiltered.filter((a: any) => a.status === 'present').length;
      const attPercentToday = todayAttFiltered.length ? Math.round((presentToday / todayAttFiltered.length) * 100) : 0;

      const staffPresent = (staffAttToday.data ?? []).filter((a: any) => a.status === 'present').length;
      const staffTotal = (staffAttToday.data ?? []).length;
      const staffPercent = staffTotal ? Math.round((staffPresent / staffTotal) * 100) : 0;

      // 7-day trend
      const trend: Record<string, { p: number; t: number }> = {};
      for (let i = 6; i >= 0; i--) {
        const d = format(subDays(new Date(), i), 'yyyy-MM-dd');
        trend[d] = { p: 0, t: 0 };
      }
      (attWeek.data ?? []).forEach((a: any) => {
        if (!trend[a.date]) return;
        trend[a.date].t++;
        if (a.status === 'present') trend[a.date].p++;
      });
      const trendArr = Object.entries(trend).map(([date, v]) => ({
        date, percent: v.t ? Math.round((v.p / v.t) * 100) : 0, total: v.t,
      }));

      const roSales = (roSalesMonth.data ?? []).reduce((s: number, r: any) => s + Number(r.total_amount || 0), 0);
      const roGallons = (roSalesMonth.data ?? []).reduce((s: number, r: any) => s + Number(r.gallons_sold || 0), 0);
      const roExp = (roExpMonth.data ?? []).reduce((s: number, r: any) => s + Number(r.amount || 0), 0);
      const pettyReceipts = (pettyMonth.data ?? []).filter((r: any) => r.entry_type === 'receipt').reduce((s: number, r: any) => s + Number(r.amount || 0), 0);
      const pettyExpenses = (pettyMonth.data ?? []).filter((r: any) => r.entry_type !== 'receipt').reduce((s: number, r: any) => s + Number(r.amount || 0), 0);
      const petty = pettyReceipts - pettyExpenses;
      const assetsTotal = (assetsCount.data ?? []).reduce((s: number, r: any) => s + Number(r.quantity || 0), 0);

      const assess = assessMonth.data ?? [];
      const avgScore = assess.length
        ? Math.round(assess.reduce((s: number, a: any) => s + (a.total_marks > 0 ? (a.obtained_marks / a.total_marks) * 100 : 0), 0) / assess.length)
        : 0;

      const fbList = (feedbackMonth.data ?? []) as Array<{ rating: number; status: string; category: string }>;
      const fbTotal = fbList.length;
      const fbAvg = fbTotal ? +(fbList.reduce((s, f) => s + (f.rating || 0), 0) / fbTotal).toFixed(1) : 0;
      const fbResolved = fbList.filter(f => f.status === 'resolved').length;
      const fbOpen = fbTotal - fbResolved;
      const fbResolvedPct = fbTotal ? Math.round((fbResolved / fbTotal) * 100) : 0;
      const fbRatingDist = [1, 2, 3, 4, 5].map(n => ({ n, count: fbList.filter(f => f.rating === n).length }));
      const fbByCat: Record<string, number> = {};
      fbList.forEach(f => { fbByCat[f.category] = (fbByCat[f.category] ?? 0) + 1; });
      const fbTopCategories = Object.entries(fbByCat).sort((a, b) => b[1] - a[1]).slice(0, 4);

      return {
        students: students.count ?? 0,
        activeStudents: activeStudents.count ?? 0,
        teachers: teachers.count ?? 0,
        classes: classes.count ?? 0,
        attPercentToday, presentToday, attTotalToday: todayAttFiltered.length,
        staffPercent, staffPresent, staffTotal,
        logsToday: logsToday.count ?? 0,
        lessonsToday: lessonsToday.count ?? 0,
        trendArr,
        hifzMonth: hifzMonth.count ?? 0,
        nazraMonth: nazraMonth.count ?? 0,
        seeratMonth: seeratMonth.count ?? 0,
        duaMonth: duaMonth.count ?? 0,
        hadeesMonth: hadeesMonth.count ?? 0,
        booksMonth: booksMonth.count ?? 0,
        avgScore,
        roSales, roGallons, roExp, roNet: roSales - roExp,
        petty,
        centerMonth: centerMonth.count ?? 0,
        trainingMonth: trainingMonth.count ?? 0,
        trainingPending: trainingPending.count ?? 0,
        projects: projects.count ?? 0,
        executionsMonth: executionsMonth.count ?? 0,
        promPending: promPending.count ?? 0,
        assetsTotal,
        cleaningToday: cleaningToday.count ?? 0,
        recentLogs: recentLogs.data ?? [],
        recentActivities: recentActivities.data ?? [],
        fbTotal, fbAvg, fbOpen, fbResolvedPct, fbRatingDist, fbTopCategories,
        recentFeedback: recentFeedback.data ?? [],
      };
    },
  });
}

function SectionTitle({ icon: Icon, title, action }: any) {
  return (
    <div className="flex items-center justify-between mb-3">
      <h2 className="font-semibold text-sm flex items-center gap-2">
        <Icon className="w-4 h-4 text-primary" />{title}
      </h2>
      {action}
    </div>
  );
}

const fmtPKR = (n: number) => `Rs ${n.toLocaleString()}`;

export default function Dashboard() {
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const { data, isLoading } = useAdminDashboard(selectedDate);
  const { isAdmin } = useAuth();
  const isToday = format(selectedDate, 'yyyy-MM-dd') === format(new Date(), 'yyyy-MM-dd');

  if (isLoading || !data) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Administrator Dashboard</h1>
          <p className="text-sm text-muted-foreground mt-1">Loading academy overview…</p>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="h-24 rounded-xl" />)}
        </div>
        <Skeleton className="h-64 rounded-xl" />
      </div>
    );
  }

  const d = data;
  const maxTrend = Math.max(...d.trendArr.map(t => t.percent), 100);

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-accent" />Administrator Dashboard
          </h1>
          <p className="text-sm text-muted-foreground mt-1">{format(selectedDate, 'EEEE, dd MMMM yyyy')} · academy overview</p>
        </div>
        <div className="flex items-center gap-2">
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline" size="sm" className={cn('justify-start text-left font-normal', !selectedDate && 'text-muted-foreground')}>
                <CalendarIcon className="mr-2 h-4 w-4" />
                {format(selectedDate, 'PPP')}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="end">
              <Calendar mode="single" selected={selectedDate} onSelect={(d) => d && setSelectedDate(d)} initialFocus className={cn('p-3 pointer-events-auto')} />
            </PopoverContent>
          </Popover>
          {!isToday && (
            <Button variant="ghost" size="sm" onClick={() => setSelectedDate(new Date())}>Today</Button>
          )}
        </div>
      </div>


      {/* Hero KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard label="Active Students" value={d.activeStudents} trend={`${d.students} total`} icon={Users} variant="primary" />
        <StatCard label="Active Teachers" value={d.teachers} trend={`${d.classes} classes`} icon={GraduationCap} variant="accent" />
        <StatCard label="Attendance Today" value={`${d.attPercentToday}%`} trend={`${d.presentToday}/${d.attTotalToday} present`} icon={CalendarCheck} variant="success" />
        <StatCard label="Staff Today" value={`${d.staffPercent}%`} trend={`${d.staffPresent}/${d.staffTotal} present`} icon={UserCheck} variant="info" />
      </div>

      {/* Pending alerts */}
      {(d.promPending > 0 || d.trainingPending > 0) && (
        <Card className="p-4 border-warning/40 bg-warning/5">
          <div className="flex items-center gap-2 mb-2">
            <AlertCircle className="w-4 h-4 text-warning" />
            <h3 className="font-semibold text-sm">Pending actions</h3>
          </div>
          <div className="flex flex-wrap gap-2">
            {d.promPending > 0 && (
              <Link to="/student-promotions"><Badge variant="outline" className="bg-card">{d.promPending} promotion{d.promPending > 1 ? 's' : ''} to review</Badge></Link>
            )}
            {d.trainingPending > 0 && (
              <Link to="/teacher-training"><Badge variant="outline" className="bg-card">{d.trainingPending} training task{d.trainingPending > 1 ? 's' : ''} open</Badge></Link>
            )}
          </div>
        </Card>
      )}

      {/* Today's Attendance Summary */}
      <Card className="p-4 md:p-5">
        <SectionTitle icon={CalendarCheck} title="Today's Attendance" />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div>
            <div className="flex items-center justify-between mb-1">
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Students</p>
              <p className="text-xs font-bold text-success">{d.attPercentToday}%</p>
            </div>
            <div className="w-full bg-muted rounded-full h-2.5 overflow-hidden">
              <div className="bg-success h-2.5 rounded-full transition-all" style={{ width: `${d.attPercentToday}%` }} />
            </div>
            <div className="flex items-center justify-between mt-1.5">
              <p className="text-sm text-muted-foreground">{d.presentToday} present</p>
              <p className="text-sm text-muted-foreground">{d.attTotalToday - d.presentToday} absent</p>
            </div>
          </div>
          <div>
            <div className="flex items-center justify-between mb-1">
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Staff</p>
              <p className="text-xs font-bold text-info">{d.staffPercent}%</p>
            </div>
            <div className="w-full bg-muted rounded-full h-2.5 overflow-hidden">
              <div className="bg-info h-2.5 rounded-full transition-all" style={{ width: `${d.staffPercent}%` }} />
            </div>
            <div className="flex items-center justify-between mt-1.5">
              <p className="text-sm text-muted-foreground">{d.staffPresent} present</p>
              <p className="text-sm text-muted-foreground">{d.staffTotal - d.staffPresent} absent</p>
            </div>
          </div>
        </div>
      </Card>

      {/* Today snapshot */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <StatCard label="Daily Logs Today" value={d.logsToday} icon={FileText} />
        <StatCard label="Lesson Plans" value={d.lessonsToday} icon={ClipboardList} />
        <StatCard label="Cleaning Done" value={d.cleaningToday} icon={ShieldCheck} />
        <StatCard label="Avg. Score (mo)" value={`${d.avgScore}%`} icon={BarChart3} />
      </div>

      {/* Attendance Trend */}
      <Card className="p-4 md:p-5">
        <SectionTitle icon={TrendingUp} title="Attendance — Last 7 days" action={<Badge variant="outline" className="text-xs">Students</Badge>} />
        <div className="flex items-end gap-2 h-32">
          {d.trendArr.map(t => (
            <div key={t.date} className="flex-1 flex flex-col items-center gap-1">
              <div className="text-[10px] text-muted-foreground">{t.percent}%</div>
              <div className="w-full bg-muted rounded-t-md overflow-hidden flex items-end" style={{ height: '80%' }}>
                <div
                  className="w-full gradient-primary rounded-t-md transition-all"
                  style={{ height: `${(t.percent / maxTrend) * 100}%` }}
                />
              </div>
              <div className="text-[10px] text-muted-foreground">{format(new Date(t.date), 'EEE')}</div>
            </div>
          ))}
        </div>
      </Card>

      {/* Tarbiyah this month */}
      <div>
        <h2 className="font-semibold text-sm mb-3 flex items-center gap-2"><Trophy className="w-4 h-4 text-accent" />Tarbiyah Progress — This Month</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
          <StatCard label="Hifz Milestones" value={d.hifzMonth} icon={Trophy} variant="success" />
          <StatCard label="Nazra Entries" value={d.nazraMonth} icon={BookOpen} />
          <StatCard label="Seerat Done" value={d.seeratMonth} icon={BookOpen} />
          <StatCard label="Duas Memorized" value={d.duaMonth} icon={Trophy} />
          <StatCard label="Hadees Memorized" value={d.hadeesMonth} icon={Trophy} />
          <StatCard label="Books Completed" value={d.booksMonth} icon={BookOpen} />
        </div>
      </div>

      {/* Operations */}
      <div>
        <h2 className="font-semibold text-sm mb-3 flex items-center gap-2"><Activity className="w-4 h-4 text-primary" />Operations — This Month</h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <StatCard label="RO Sales" value={fmtPKR(d.roSales)} trend={`${d.roGallons} gallons`} icon={Droplets} variant="info" />
          <StatCard label="RO Expenses" value={fmtPKR(d.roExp)} icon={Droplets} />
          <StatCard label="RO Net" value={fmtPKR(d.roNet)} icon={TrendingUp} variant={d.roNet >= 0 ? 'success' : 'default'} />
          <StatCard label="Petty Cash Net" value={fmtPKR(d.petty)} icon={Wallet} variant={d.petty >= 0 ? 'success' : 'default'} />
          <StatCard label="Center Activities" value={d.centerMonth} icon={Landmark} />
          <StatCard label="Training Sessions" value={d.trainingMonth} icon={GraduationCap} />
          <StatCard label="Active Projects" value={d.projects} trend={`${d.executionsMonth} new this month`} icon={FolderKanban} variant="accent" />
          <StatCard label="Assets Tracked" value={d.assetsTotal} icon={ShieldCheck} />
        </div>
      </div>

      {/* Recent activity feeds */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card className="p-4 md:p-5">
          <SectionTitle icon={FileText} title="Latest Daily Logs" action={<Link to="/daily-logs"><Badge variant="outline" className="text-xs">View all</Badge></Link>} />
          {d.recentLogs.length === 0 ? (
            <p className="text-sm text-muted-foreground">No logs yet.</p>
          ) : (
            <div className="space-y-2">
              {d.recentLogs.map((log: any) => (
                <div key={log.id} className="flex items-start gap-3 py-2 border-b border-border last:border-0">
                  <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <span className="text-xs font-bold text-primary">{log.rating}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{log.students?.full_name ?? 'Unknown'}</p>
                    <p className="text-xs text-muted-foreground truncate">{log.subject}: {log.topic}</p>
                    <p className="text-[10px] text-muted-foreground">{log.teachers?.name ?? '—'} · {ratingLabels[log.rating]} · {log.date}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card className="p-4 md:p-5">
          <SectionTitle icon={Landmark} title="Recent Center Activities" action={<Link to="/center-activities"><Badge variant="outline" className="text-xs">View all</Badge></Link>} />
          {d.recentActivities.length === 0 ? (
            <p className="text-sm text-muted-foreground">No activities logged.</p>
          ) : (
            <div className="space-y-2">
              {d.recentActivities.map((a: any) => (
                <div key={a.id} className="flex items-start gap-3 py-2 border-b border-border last:border-0">
                  <div className="w-8 h-8 rounded-full bg-accent/15 flex items-center justify-center flex-shrink-0">
                    <Clock className="w-4 h-4 text-accent" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{a.topic}</p>
                    <p className="text-xs text-muted-foreground capitalize">{a.activity_type} · {a.attendees_count} attendees</p>
                    <p className="text-[10px] text-muted-foreground">{a.date}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      {isAdmin && (
        <div>
          <h2 className="font-semibold text-sm mb-3 flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-primary" />Feedback — This Month
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-3">
            <StatCard label="Total Feedback" value={d.fbTotal} icon={MessageSquare} variant="primary" />
            <StatCard label="Avg Rating" value={d.fbTotal ? `${d.fbAvg} / 5` : '—'} icon={Star} variant="accent" />
            <StatCard label="Open" value={d.fbOpen} icon={AlertCircle} />
            <StatCard label="Resolved" value={`${d.fbResolvedPct}%`} icon={ShieldCheck} variant="success" />
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <Card className="p-4 md:p-5">
              <SectionTitle icon={Star} title="Rating Distribution" />
              {d.fbTotal === 0 ? (
                <p className="text-sm text-muted-foreground">No feedback this month.</p>
              ) : (
                <div className="space-y-1.5">
                  {d.fbRatingDist.slice().reverse().map((r: any) => {
                    const pct = d.fbTotal ? Math.round((r.count / d.fbTotal) * 100) : 0;
                    return (
                      <div key={r.n} className="flex items-center gap-2">
                        <span className="text-xs w-10 text-muted-foreground">{r.n} ★</span>
                        <div className="flex-1 bg-muted rounded-full h-2 overflow-hidden">
                          <div className="h-2 gradient-accent rounded-full" style={{ width: `${pct}%` }} />
                        </div>
                        <span className="text-xs w-10 text-right text-muted-foreground">{r.count}</span>
                      </div>
                    );
                  })}
                </div>
              )}
              {d.fbTopCategories.length > 0 && (
                <div className="mt-4 pt-3 border-t border-border">
                  <p className="text-xs font-medium text-muted-foreground mb-2">Top Categories</p>
                  <div className="flex flex-wrap gap-1.5">
                    {d.fbTopCategories.map(([cat, n]: [string, number]) => (
                      <Badge key={cat} variant="outline" className="text-xs">{cat} · {n}</Badge>
                    ))}
                  </div>
                </div>
              )}
            </Card>
            <Card className="p-4 md:p-5">
              <SectionTitle
                icon={MessageSquare}
                title="Recent Feedback"
                action={<Link to="/feedback"><Badge variant="outline" className="text-xs">View all</Badge></Link>}
              />
              {d.recentFeedback.length === 0 ? (
                <p className="text-sm text-muted-foreground">No feedback yet.</p>
              ) : (
                <div className="space-y-2">
                  {d.recentFeedback.map((f: any) => (
                    <Link
                      key={f.id}
                      to="/feedback"
                      className="flex items-start gap-3 py-2 border-b border-border last:border-0 hover:bg-muted/30 rounded-md px-1 -mx-1"
                    >
                      <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                        <span className="text-xs font-bold text-primary">{f.rating}</span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm truncate">{f.comment}</p>
                        <p className="text-[10px] text-muted-foreground">
                          {f.category} · {f.status === 'in_review' ? 'In Review' : f.status === 'resolved' ? 'Resolved' : 'New'} · {format(new Date(f.created_at), 'PP')}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
