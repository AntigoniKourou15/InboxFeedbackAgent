import type { Ticket, ProductSettings } from "@shared/schema";

export function generateMockFromTemplate(
  ticket: Ticket,
  productSettings?: ProductSettings | null
): string {
  const title = ticket.title || "Feature Request";
  const description = ticket.description || "";
  const mockParams = ticket.mockParams || {};
  const buttons = (mockParams as any).buttons || [];
  const inputs = (mockParams as any).inputs || [];
  const labels = (mockParams as any).labels || {};
  const hasModal = (mockParams as any).has_modal || false;

  // Extract button/feature text from title or description
  const featureText = extractFeatureText(title, description);

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title}</title>
  <style>
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }
    
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', system-ui, sans-serif;
      background: #fafafa;
      color: #1a1a1a;
      line-height: 1.5;
    }
    
    .container {
      max-width: 1200px;
      margin: 0 auto;
      min-height: 100vh;
      display: flex;
      flex-direction: column;
    }
    
    header {
      background: white;
      border-bottom: 1px solid #e5e5e5;
      padding: 16px 24px;
      display: flex;
      align-items: center;
      justify-content: space-between;
    }
    
    .logo {
      font-weight: 600;
      font-size: 18px;
      color: #1a1a1a;
    }
    
    nav {
      display: flex;
      gap: 24px;
    }
    
    nav a {
      color: #666;
      text-decoration: none;
      font-size: 14px;
    }
    
    nav a:hover {
      color: #1a1a1a;
    }
    
    main {
      flex: 1;
      padding: 48px 24px;
    }
    
    .content {
      background: white;
      border-radius: 8px;
      padding: 32px;
      box-shadow: 0 1px 3px rgba(0,0,0,0.1);
      max-width: 800px;
      margin: 0 auto;
    }
    
    h1 {
      font-size: 24px;
      font-weight: 600;
      margin-bottom: 8px;
      color: #1a1a1a;
    }
    
    .subtitle {
      color: #666;
      font-size: 14px;
      margin-bottom: 32px;
    }
    
    .feature-section {
      margin: 32px 0;
      padding: 24px;
      background: #f9f9f9;
      border-radius: 6px;
      border: 1px solid #e5e5e5;
    }
    
    .feature-label {
      font-size: 12px;
      font-weight: 500;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      color: #666;
      margin-bottom: 12px;
    }
    
    button {
      background: #1a1a1a;
      color: white;
      border: none;
      padding: 10px 20px;
      border-radius: 6px;
      font-size: 14px;
      font-weight: 500;
      cursor: pointer;
      transition: background 0.2s;
    }
    
    button:hover {
      background: #333;
    }
    
    button.secondary {
      background: white;
      color: #1a1a1a;
      border: 1px solid #e5e5e5;
    }
    
    button.secondary:hover {
      background: #f9f9f9;
    }
    
    .button-group {
      display: flex;
      gap: 12px;
      flex-wrap: wrap;
    }
    
    .form-group {
      margin-bottom: 20px;
    }
    
    label {
      display: block;
      font-size: 14px;
      font-weight: 500;
      margin-bottom: 6px;
      color: #1a1a1a;
    }
    
    input, select {
      width: 100%;
      padding: 10px 12px;
      border: 1px solid #e5e5e5;
      border-radius: 6px;
      font-size: 14px;
      font-family: inherit;
      transition: border-color 0.2s;
    }
    
    input:focus, select:focus {
      outline: none;
      border-color: #1a1a1a;
    }
    
    .modal {
      display: none;
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: rgba(0,0,0,0.5);
      align-items: center;
      justify-content: center;
      z-index: 1000;
    }
    
    .modal.active {
      display: flex;
    }
    
    .modal-content {
      background: white;
      border-radius: 8px;
      padding: 32px;
      max-width: 500px;
      width: 90%;
      box-shadow: 0 20px 25px -5px rgba(0,0,0,0.3);
    }
    
    .modal h2 {
      font-size: 20px;
      margin-bottom: 16px;
    }
    
    .modal-actions {
      display: flex;
      gap: 12px;
      justify-content: flex-end;
      margin-top: 24px;
    }
  </style>
</head>
<body>
  <div class="container">
    <header>
      <div class="logo">${productSettings?.productName || "Product"}</div>
      <nav>
        <a href="#">Dashboard</a>
        <a href="#">Settings</a>
        <a href="#">Help</a>
      </nav>
    </header>
    
    <main>
      <div class="content">
        <h1>${title}</h1>
        <p class="subtitle">${description || "New feature implementation"}</p>
        
        <div class="feature-section">
          <div class="feature-label">New Feature</div>
          
          ${inputs.length > 0 ? `
          <form id="featureForm">
            ${inputs.map((input: string) => `
              <div class="form-group">
                <label for="${input}">${labels[input] || input}</label>
                <input type="text" id="${input}" placeholder="Enter ${labels[input] || input}">
              </div>
            `).join('')}
          </form>
          ` : ''}
          
          ${buttons.length > 0 ? `
          <div class="button-group">
            ${buttons.map((btn: string, index: number) => `
              <button class="${index === 0 ? '' : 'secondary'}" onclick="handleAction('${btn}')">
                ${labels[btn] || btn}
              </button>
            `).join('')}
          </div>
          ` : `
          <div class="button-group">
            <button onclick="handleAction('feature')">${featureText}</button>
          </div>
          `}
        </div>
      </div>
    </main>
  </div>
  
  ${hasModal ? `
  <div class="modal" id="modal">
    <div class="modal-content">
      <h2>Confirm Action</h2>
      <p>Are you sure you want to proceed?</p>
      <div class="modal-actions">
        <button class="secondary" onclick="closeModal()">Cancel</button>
        <button onclick="confirmAction()">Confirm</button>
      </div>
    </div>
  </div>
  ` : ''}
  
  <script>
    function handleAction(action) {
      console.log('Action triggered:', action);
      ${hasModal ? "document.getElementById('modal').classList.add('active');" : "alert('Action: ' + action);"}
    }
    
    function closeModal() {
      document.getElementById('modal').classList.remove('active');
    }
    
    function confirmAction() {
      alert('Action confirmed!');
      closeModal();
    }
  </script>
</body>
</html>`;
}

function extractFeatureText(title: string, description: string): string {
  // Extract action words from title/description
  const text = (title + " " + description).toLowerCase();
  
  if (text.includes('export')) return 'Export';
  if (text.includes('import')) return 'Import';
  if (text.includes('download')) return 'Download';
  if (text.includes('upload')) return 'Upload';
  if (text.includes('delete')) return 'Delete';
  if (text.includes('create')) return 'Create';
  if (text.includes('add')) return 'Add';
  if (text.includes('edit')) return 'Edit';
  if (text.includes('update')) return 'Update';
  if (text.includes('save')) return 'Save';
  if (text.includes('submit')) return 'Submit';
  if (text.includes('send')) return 'Send';
  if (text.includes('share')) return 'Share';
  
  // Default
  return 'Action';
}
