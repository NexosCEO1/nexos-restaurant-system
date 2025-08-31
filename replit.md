# Restaurant Bridge - Toast POS & Rosnet Integration

## Overview

Restaurant Bridge is a comprehensive data synchronization platform that automates the flow of sales, inventory, and operational data between Toast POS systems and Rosnet management software for restaurant operations. The application features real-time data sync, AI-powered prep list generation, automated validation, and end-of-day closure processes.

The system is built as a full-stack web application using React for the frontend, Express.js for the backend, and PostgreSQL with Drizzle ORM for data persistence. It provides a real-time dashboard for monitoring sync operations, data validation metrics, and AI-generated prep lists with accuracy tracking.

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
- **Scheduling**: Node-cron for automated end-of-day closures and periodic sync operations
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
- **AI/ML Services**: Machine learning models for demand prediction, seasonal adjustments, and waste optimization in prep list generation
- **WebSocket Communication**: Real-time updates for sync status, validation results, and system notifications
- **Cron Scheduling**: Automated end-of-day processes and periodic data synchronization
- **Data Validation**: Multi-layer validation including completeness, consistency, accuracy, and timeliness metrics

The architecture emphasizes real-time data flow, automated validation, and AI-enhanced operational efficiency while maintaining data integrity and providing comprehensive audit trails for restaurant operations.