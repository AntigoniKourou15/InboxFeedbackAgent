import PriorityIndicator from '../PriorityIndicator';

export default function PriorityIndicatorExample() {
  return (
    <div className="flex gap-4">
      <PriorityIndicator priority="p1" />
      <PriorityIndicator priority="p2" />
      <PriorityIndicator priority="p3" />
    </div>
  );
}
