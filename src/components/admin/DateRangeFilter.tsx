import { X } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';

interface Props {
  from: string;
  to: string;
  onFromChange: (v: string) => void;
  onToChange: (v: string) => void;
  onClear: () => void;
  resultCount?: number;
  totalCount?: number;
}

export function DateRangeFilter({ from, to, onFromChange, onToChange, onClear, resultCount, totalCount }: Props) {
  const active = from || to;
  return (
    <div className="flex flex-wrap items-end gap-2 p-3 bg-muted/40 border rounded-lg">
      <div className="flex-1 min-w-[120px]">
        <Label className="text-xs text-muted-foreground">From</Label>
        <Input type="date" value={from} onChange={e => onFromChange(e.target.value)} className="h-9" />
      </div>
      <div className="flex-1 min-w-[120px]">
        <Label className="text-xs text-muted-foreground">To</Label>
        <Input type="date" value={to} onChange={e => onToChange(e.target.value)} className="h-9" />
      </div>
      {active && (
        <Button variant="ghost" size="sm" onClick={onClear} className="h-9 gap-1">
          <X className="w-4 h-4" /> Clear
        </Button>
      )}
      {active && typeof resultCount === 'number' && (
        <p className="text-xs text-muted-foreground basis-full">
          Showing {resultCount} of {totalCount}
        </p>
      )}
    </div>
  );
}
