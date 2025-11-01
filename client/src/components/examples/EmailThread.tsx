import EmailThread from '../EmailThread';

export default function EmailThreadExample() {
  const messages = [
    {
      id: "1",
      from: "user" as const,
      sender: "sarah@nekod.co",
      content: "We need to add CSV export to the reports page. Users are asking for this constantly.",
      timestamp: "2 hours ago"
    },
    {
      id: "2",
      from: "agent" as const,
      sender: "Feedback Agent",
      content: "Thanks for the feedback! I've classified this as a P1 feature request for the reports component.\n\nTo better understand the requirement: Should the export include all report data or allow users to select specific columns?",
      timestamp: "2 hours ago"
    }
  ];

  return <EmailThread messages={messages} />;
}
