# Inbox Feedback Agent

## Overview

Inbox Feedback Agent is a productivity tool for managing structured feedback tickets from users. Early adopters send screenshots and notes to an AgentMail inbox, where an AI agent classifies feedback (feature/bug/UX), creates structured backlog items, generates clickable mock pages from templates, and replies with clarifying questions. The application provides a Linear-inspired interface for viewing, managing, and tracking these feedback tickets through their lifecycle.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework**: React with TypeScript using Vite as the build tool

**UI Components**: Radix UI primitives wrapped with shadcn/ui component library configured in "new-york" style

**Styling**: 
- Tailwind CSS with custom design tokens
- Linear-inspired design system emphasizing information hierarchy through typography
- Custom CSS variables for theme colors, elevation states, and interactive elements
- Inter font family for UI, JetBrains Mono for technical details

**State Management**: 
- TanStack Query (React Query) for server state with custom query client configuration
- No global client state management (relying on server state and local component state)

**Routing**: Wouter for lightweight client-side routing

**Key Design Principles**:
- Information hierarchy through typography scale rather than color
- Generous whitespace and consistent spacing (2, 4, 6, 8, 12, 16, 24 units)
- Fast visual scanning with structured layouts
- Productivity-focused interface patterns

### Backend Architecture

**Runtime**: Node.js with Express server

**Language**: TypeScript with ES modules

**API Pattern**: RESTful API with conventional CRUD endpoints

**File Upload**: Multer middleware for handling image attachments (10MB limit, image types only)

**Storage Layer**: Abstract storage interface (`IStorage`) with in-memory implementation (`MemStorage`)
- Supports User management
- Product Settings configuration
- Ticket CRUD operations
- Email message history per ticket

**AI Integration**: 
- OpenAI-compatible API via Replit's AI Integrations service
- Classification of feedback into feature/bug/UX categories
- Generation of ticket metadata (priority, component, suggested solution)
- Mock UI parameter generation for wireframes
- Clarifying question generation
- **Hyperspell Memory & Context Layer**:
  - Product documentation storage and retrieval
  - Semantic search across stored documentation during classification
  - Supports both direct content input and URL-based documentation fetching
  - Documentation automatically indexed and queried to enhance AI classification accuracy

### Data Models

**Users**: Basic authentication entities with username/password

**Product Settings**: Configurable context for AI classification
- Product name and description
- Reference images (array of URLs)
- Design notes for maintaining consistent mock generation

**Tickets**: Core feedback entities with rich metadata
- Type classification (feature/bug/UX)
- Priority levels (p1/p2/p3)
- Component categorization
- AI-generated summary, description, suggested solution, and impact analysis
- Mock parameters (buttons, inputs, modals, labels) for wireframe generation
- Status workflow (drafted → clarifying → confirmed → closed)
- Sender email tracking
- Optional screenshot URL
- Next clarifying question
- Thread ID tracking for email conversation continuity

**Email Messages**: Conversation thread tracking
- Links to parent ticket
- Direction tracking (user/agent)
- Sender identification
- Message content and timestamps

### External Dependencies

**Database**: 
- Drizzle ORM configured for PostgreSQL dialect
- Schema defines tables with UUID primary keys using `gen_random_uuid()`
- Migration output to `./migrations` directory
- Currently using in-memory storage implementation pending database connection

**Email Service**: 
- AgentMail for receiving user feedback and sending agent responses
- Webhook endpoint `/api/webhooks/agentmail` for incoming messages
- Thread-aware processing: replies in the same thread update existing tickets instead of creating duplicates
- Response parsing: detects YES (confirms), NO/NOT THIS (closes), and CHANGE (clarifies) responses
- API integration for sending replies with ticket/mock links

**AI Service**: 
- OpenAI API (via Replit AI Integrations)
- Used for intelligent classification and question generation
- Product settings provide context for consistent AI behavior

**Hyperspell Service**:
- Memory and context layer API for AI agents
- Stores product documentation in searchable collections
- Semantic search retrieves relevant docs during feedback classification
- Supports URL fetching: automatically downloads and indexes external documentation
- Documentation enhances AI's understanding of product context for better mock generation

**Third-party UI Libraries**:
- Radix UI component primitives (20+ components)
- TanStack Query for data fetching
- Wouter for routing
- date-fns for date formatting
- class-variance-authority and clsx for conditional styling

**Development Tools**:
- Vite for development server and build
- Replit-specific plugins (cartographer, dev banner, runtime error modal)
- tsx for TypeScript execution
- esbuild for production bundling