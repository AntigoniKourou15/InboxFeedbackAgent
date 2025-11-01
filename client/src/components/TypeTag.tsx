import { Badge } from "@/components/ui/badge";

export type TicketType = "feature" | "bug" | "ux";

interface TypeTagProps {
  type: TicketType;
}

export default function TypeTag({ type }: TypeTagProps) {
  const getStyles = () => {
    switch (type) {
      case "feature":
        return "bg-chart-1/10 text-chart-1 border-chart-1/20";
      case "bug":
        return "bg-destructive/10 text-destructive border-destructive/20";
      case "ux":
        return "bg-chart-4/10 text-chart-4 border-chart-4/20";
      default:
        return "bg-muted text-muted-foreground";
    }
  };

  return (
    <Badge variant="outline" className={`text-xs font-medium border ${getStyles()}`} data-testid={`tag-type-${type}`}>
      {type.toUpperCase()}
    </Badge>
  );
}
