import MetadataPanel from '../MetadataPanel';

export default function MetadataPanelExample() {
  const metadata = [
    { label: "Ticket ID", value: "T-2401" },
    { label: "Component", value: "Reports" },
    { label: "Priority", value: "P1" },
    { label: "Impact", value: "High - affects 80% of users" },
    { label: "Sender", value: "sarah@nekod.co" },
    { label: "Created", value: "Nov 1, 2025 14:30" }
  ];

  return (
    <div className="max-w-sm">
      <MetadataPanel
        metadata={metadata}
        ticketId="1"
        onViewMock={() => console.log('View mock clicked')}
        onReply={() => console.log('Reply clicked')}
      />
    </div>
  );
}
