import { User } from 'lucide-react';

interface Props {
  name?: string | null;
  fallback?: string | null;
  date?: string | null;
  className?: string;
}

/**
 * Small footer line indicating who posted / uploaded an entry.
 * Shows: "Posted by <name> · <date>"
 */
export default function PostedBy({ name, fallback, date, className = '' }: Props) {
  const display = (name && name.trim()) || (fallback && fallback.trim()) || 'Unknown';
  const when = date ? new Date(date).toLocaleDateString(undefined, { day: '2-digit', month: 'short', year: 'numeric' }) : null;
  return (
    <p className={`text-[11px] text-muted-foreground flex items-center gap-1 ${className}`}>
      <User className="w-3 h-3" />
      <span>Posted by <strong className="font-medium text-foreground/80">{display}</strong></span>
      {when && <span>· {when}</span>}
    </p>
  );
}
