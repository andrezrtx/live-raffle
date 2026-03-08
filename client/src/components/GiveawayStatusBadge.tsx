import { PlayCircle, PauseCircle, CheckCircle2, Clock } from "lucide-react";

interface StatusBadgeProps {
  status: 'idle' | 'active' | 'paused' | 'completed';
}

export function GiveawayStatusBadge({ status }: StatusBadgeProps) {
  const config = {
    idle: {
      color: "text-zinc-400",
      bg: "bg-zinc-500/10 border-zinc-500/20",
      icon: Clock,
      label: "Waiting to Start"
    },
    active: {
      color: "text-green-400",
      bg: "bg-green-500/10 border-green-500/20",
      icon: PlayCircle,
      label: "Live Now"
    },
    paused: {
      color: "text-amber-400",
      bg: "bg-amber-500/10 border-amber-500/20",
      icon: PauseCircle,
      label: "Paused"
    },
    completed: {
      color: "text-primary",
      bg: "bg-primary/10 border-primary/30",
      icon: CheckCircle2,
      label: "Completed"
    }
  };

  const { color, bg, icon: Icon, label } = config[status];

  return (
    <div className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full border text-sm font-bold uppercase tracking-wider ${bg} ${color}`}>
      <Icon className="w-4 h-4" />
      {label}
      {status === 'active' && (
        <span className="relative flex h-2 w-2 ml-1">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
        </span>
      )}
    </div>
  );
}
