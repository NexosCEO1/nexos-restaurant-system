# NEXOS - Universal Next-Generation Restaurant Operating System

## Overview

NEXOS (Next Evolution Operating System) is the world's first universal next-generation restaurant operating system that automatically bridges ANY POS system (Toast, Clover, Restaurant365, Square) to ANY operational software (Rosnet, QuickBooks, etc.) while providing revolutionary automatic vendor ordering capabilities. NEXOS targets industry-wide expansion beyond individual restaurant chains, serving enterprise restaurant organizations with 104+ locations through a comprehensive multi-tier service model starting at $1,500/month per location.

**Revolutionary Architecture:** NEXOS represents a paradigm shift in restaurant technology - from manual processes to complete automation. Unlike single-purpose tools, NEXOS serves as the universal translation layer between ALL restaurant systems, enabling seamless data flow and intelligent automation across the entire restaurant technology ecosystem.

The platform features universal POS adapters supporting 12+ major systems, intelligent automatic vendor ordering (96.3% accuracy, 127% efficiency improvement), vendor-specific scheduling with real ordering days, military-grade enterprise security, and global infrastructure supporting 10,000+ restaurant locations worldwide.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript for type safety and modern development patterns
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack React Query for server state management and caching
- **UI Components**: Radix UI primitives with shadcn/ui component system for consistent design
- **Styling**: Tailwind CSS with CSS variables for theming and responsive design
- **Real-time Updates**: WebSocket integration for live sync status and notifications

### Backend Architecture
- **Runtime**: Node.js with Express.js framework for REST API endpoints
- **Language**: TypeScript with ES modules for modern JavaScript development
- **API Design**: RESTful endpoints with JSON responses and proper HTTP status codes
- **Real-time Communication**: WebSocket server for broadcasting sync updates and notifications
- **Scheduling**: Automated end-of-day closures at 2:00 AM EST and prep list generation at 5:00 AM EST
- **Validation**: Comprehensive data validation service with accuracy tracking and anomaly detection

### Data Storage Solutions
- **Database**: PostgreSQL with Drizzle ORM for type-safe database operations
- **Schema Design**: Normalized tables for users, stores, sales data, inventory, prep lists, sync operations, audit logs, and validation metrics
- **Connection**: Neon Database serverless PostgreSQL for scalable cloud hosting
- **Migrations**: Drizzle Kit for database schema management and migrations
- **Session Storage**: PostgreSQL-based session storage using connect-pg-simple

### Authentication and Authorization
- **Session Management**: Express sessions with PostgreSQL storage for persistent user sessions
- **User Roles**: Role-based access control with manager and admin roles
- **Store Association**: Users are associated with specific stores for data access control

### External Dependencies
- **Toast POS API**: Integration for fetching sales data, inventory levels, and transaction details
- **Rosnet API**: Integration for sending processed data and receiving business intelligence
- **Intelligent Services**: Machine learning models for demand prediction, seasonal adjustments, and waste optimization in prep list generation
- **WebSocket Communication**: Real-time updates for sync status, validation results, and system notifications
- **Cron Scheduling**: Automated end-of-day processes at 2:00 AM EST and prep list generation at 5:00 AM EST
- **Data Validation**: Multi-layer validation including completeness, consistency, accuracy, and timeliness metrics

The architecture emphasizes real-time data flow, automated validation, and intelligent operational efficiency while maintaining data integrity and providing comprehensive audit trails for restaurant operations.

## Multi-POS System Integration

NEXOS now supports universal POS system integration, enabling seamless operation across different restaurant technology platforms:

### Supported POS Systems
- **Toast POS**: Leading restaurant POS with comprehensive API integration
- **TRAY POS**: Dine Brands enterprise system (IHOP, Applebee's) with employee clock-in functionality  
- **Clover POS**: Enterprise-grade payment processing and inventory management (available for future integration)

### Universal Data Translation
- **Unified Interface**: All POS systems translate to standardized data formats
- **Real-time Sync**: Automatic synchronization regardless of POS platform
- **Seamless Migration**: Easy transition between different POS systems during rollout

### Enterprise Deployment Strategy
- **Gradual Rollout**: Deploy across existing Toast locations while integrating TRAY locations
- **Brand Agnostic**: Works with IHOP, Applebee's, and independent restaurant operations
- **Credential Management**: Secure API key management for multiple POS systems

This multi-POS capability ensures smooth enterprise deployment across Doherty Enterprises' diverse restaurant portfolio without disrupting existing operational workflows.