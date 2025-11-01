import MockWireframe from '../MockWireframe';

export default function MockWireframeExample() {
  const mockParams = {
    buttons: ["export", "filter", "cancel"],
    inputs: ["dateRange", "format"],
    has_modal: false,
    labels: {
      export: "Export Data",
      filter: "Apply Filters",
      cancel: "Cancel",
      dateRange: "Select Date Range",
      format: "Export Format"
    }
  };

  return <MockWireframe params={mockParams} />;
}
