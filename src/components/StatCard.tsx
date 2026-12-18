import { LucideIcon } from 'lucide-react';

interface StatCardProps {
  label: string;
  value: string | number;
  icon: LucideIcon;
  trend?: string;
  variant?: 'default' | 'primary' | 'accent' | 'success' | 'info';
}

const variantStyles = {
  default: 'bg-card text-card-foreground',
  primary: 'gradient-primary text-primary-foreground',
  accent: 'gradient-accent text-accent-foreground',
  success: 'bg-success text-success-foreground',
  info: 'bg-info text-info-foreground',
};

export default function StatCard({ label, value, icon: Icon, trend, variant = 'default' }: StatCardProps) {
  return (
    <div className={`rounded-xl p-4 md:p-5 shadow-card animate-fade-in ${variantStyles[variant]}`}>
      <div className="flex items-start justify-between">
        <div>
          <p className={`text-xs font-medium uppercase tracking-wide ${variant === 'default' ? 'text-muted-foreground' : 'opacity-80'}`}>
            {label}
          </p>
          <p className="text-2xl md:text-3xl font-bold mt-1 animate-count-up">{value}</p>
          {trend && (
            <p className={`text-xs mt-1 ${variant === 'default' ? 'text-success' : 'opacity-80'}`}>{trend}</p>
          )}
        </div>
        <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${variant === 'default' ? 'bg-primary/10' : 'bg-background/15'}`}>
          <Icon className="w-5 h-5" />
        </div>
      </div>
    </div>
  );
}
