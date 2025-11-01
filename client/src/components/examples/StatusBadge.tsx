import StatusBadge from '../StatusBadge';

export default function StatusBadgeExample() {
  return (
    <div className="flex gap-2">
      <StatusBadge status="drafted" />
      <StatusBadge status="clarifying" />
      <StatusBadge status="confirmed" />
      <StatusBadge status="closed" />
    </div>
  );
}
