import TicketCard from '../TicketCard';

export default function TicketCardExample() {
  return (
    <div className="max-w-2xl">
      <TicketCard
        id="1"
        status="clarifying"
        priority="p1"
        type="feature"
        title="Add export functionality to reports"
        summary="Users need to export report data to CSV and Excel formats for offline analysis and sharing with stakeholders."
        component="reports"
        sender="sarah@nekod.co"
        timestamp="2 hours ago"
      />
    </div>
  );
}
