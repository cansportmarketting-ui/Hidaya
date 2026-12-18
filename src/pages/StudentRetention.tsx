import { useMemo, useState } from 'react';
import { useStudents } from '@/hooks/useStudents';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import StatCard from '@/components/StatCard';
import { Users, UserCheck, UserMinus, TrendingUp, Printer } from 'lucide-react';

function defaultFrom() {
  const d = new Date();
  d.setMonth(d.getMonth() - 12);
  return d.toISOString().slice(0, 10);
}
function today() {
  return new Date().toISOString().slice(0, 10);
}

export default function StudentRetention() {
  const { data: students = [], isLoading } = useStudents();
  const [from, setFrom] = useState(defaultFrom());
  const [to, setTo] = useState(today());
  const [classFilter, setClassFilter] = useState<string>('all');
  const [programFilter, setProgramFilter] = useState<string>('all');

  const classLevels = useMemo(
    () => Array.from(new Set(students.map(s => s.class_level).filter(Boolean))).sort(),
    [students]
  );

  const result = useMemo(() => {
    const fromD = new Date(from);
    const toD = new Date(to);

    const inScope = students.filter(s => {
      if (!s.admission_date) return false;
      const adm = new Date(s.admission_date);
      if (adm > toD) return false;
      if (classFilter !== 'all' && s.class_level !== classFilter) return false;
      if (programFilter !== 'all' && !(s.programs || []).includes(programFilter)) return false;
      return true;
    });

    // Cohort: students admitted on/before fromD (i.e., they existed at the start of the window)
    const cohort = inScope.filter(s => new Date(s.admission_date) <= fromD);
    const retained = cohort.filter(s => s.status === 'active');
    const lost = cohort.filter(s => s.status !== 'active');

    // New admissions during the window
    const newJoins = inScope.filter(s => {
      const adm = new Date(s.admission_date);
      return adm > fromD && adm <= toD;
    });

    const rate = cohort.length ? (retained.length / cohort.length) * 100 : 0;

    return { cohort, retained, lost, newJoins, rate };
  }, [students, from, to, classFilter, programFilter]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold">Student Retention</h1>
          <p className="text-sm text-muted-foreground">
            Track students retained between two dates. Cohort = students admitted on or before the start date.
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={() => window.print()}>
          <Printer className="w-4 h-4 mr-2" /> Print
        </Button>
      </div>

      <Card className="p-4">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
          <div>
            <Label className="text-xs">From</Label>
            <Input type="date" value={from} onChange={e => setFrom(e.target.value)} />
          </div>
          <div>
            <Label className="text-xs">To</Label>
            <Input type="date" value={to} onChange={e => setTo(e.target.value)} />
          </div>
          <div>
            <Label className="text-xs">Class</Label>
            <Select value={classFilter} onValueChange={setClassFilter}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Classes</SelectItem>
                {classLevels.map(c => (
                  <SelectItem key={c} value={c}>{c}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label className="text-xs">Program</Label>
            <Select value={programFilter} onValueChange={setProgramFilter}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Programs</SelectItem>
                <SelectItem value="academy">Academy</SelectItem>
                <SelectItem value="tarbiyah">Tarbiyah</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <StatCard label="Cohort Size" value={result.cohort.length} icon={Users} variant="default" />
        <StatCard label="Retained" value={result.retained.length} icon={UserCheck} variant="success" />
        <StatCard label="Left / Inactive" value={result.lost.length} icon={UserMinus} variant="accent" />
        <StatCard label="Retention Rate" value={`${result.rate.toFixed(1)}%`} icon={TrendingUp} variant="primary" />
      </div>

      {result.newJoins.length > 0 && (
        <p className="text-sm text-muted-foreground">
          + {result.newJoins.length} new admission{result.newJoins.length > 1 ? 's' : ''} during this period (not part of the cohort).
        </p>
      )}

      <Card className="p-4">
        <h2 className="font-semibold mb-3">Retained Students ({result.retained.length})</h2>
        {isLoading ? (
          <p className="text-sm text-muted-foreground">Loading...</p>
        ) : result.retained.length === 0 ? (
          <p className="text-sm text-muted-foreground">No retained students in this window.</p>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Code</TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead>Class</TableHead>
                  <TableHead>Programs</TableHead>
                  <TableHead>Admission Date</TableHead>
                  <TableHead>Years</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {result.retained.map(s => {
                  const yrs = ((Date.now() - new Date(s.admission_date).getTime()) / (1000 * 60 * 60 * 24 * 365)).toFixed(1);
                  return (
                    <TableRow key={s.id}>
                      <TableCell className="font-mono text-xs">{s.student_code}</TableCell>
                      <TableCell className="font-medium">{s.full_name}</TableCell>
                      <TableCell>{s.class_level}</TableCell>
                      <TableCell>
                        <div className="flex gap-1 flex-wrap">
                          {(s.programs || []).map(p => (
                            <Badge key={p} variant="secondary" className="text-xs">{p}</Badge>
                          ))}
                        </div>
                      </TableCell>
                      <TableCell>{s.admission_date}</TableCell>
                      <TableCell>{yrs}</TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        )}
      </Card>

      {result.lost.length > 0 && (
        <Card className="p-4">
          <h2 className="font-semibold mb-3">Not Retained ({result.lost.length})</h2>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Code</TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead>Class</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Admission Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {result.lost.map(s => (
                  <TableRow key={s.id}>
                    <TableCell className="font-mono text-xs">{s.student_code}</TableCell>
                    <TableCell className="font-medium">{s.full_name}</TableCell>
                    <TableCell>{s.class_level}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className="capitalize">{s.status}</Badge>
                    </TableCell>
                    <TableCell>{s.admission_date}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </Card>
      )}
    </div>
  );
}
