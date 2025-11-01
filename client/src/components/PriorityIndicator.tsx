export type Priority = "p1" | "p2" | "p3";

interface PriorityIndicatorProps {
  priority: Priority;
}

export default function PriorityIndicator({ priority }: PriorityIndicatorProps) {
  const getColor = () => {
    switch (priority) {
      case "p1":
        return "bg-destructive";
      case "p2":
        return "bg-chart-2";
      case "p3":
        return "bg-muted-foreground";
      default:
        return "bg-muted-foreground";
    }
  };

  return (
    <div className="flex items-center gap-2" data-testid={`priority-${priority}`}>
      <div className={`w-2 h-2 rounded-full ${getColor()}`} />
      <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{priority.toUpperCase()}</span>
    </div>
  );
}
