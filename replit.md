# Base44 App - HeroOS Church Management System

## Project Overview
A comprehensive React-based church management system built with Vite, featuring modern UI components and extensive functionality for church operations.

## Current Status
✅ **Successfully imported and configured for Replit environment**
- Development server running on port 5000
- All dependencies installed and optimized
- Import paths fixed and components loading correctly
- Production deployment configured

## Recent Changes (September 13, 2025)
- Imported project from GitHub repository HeroChurch/heroOS2
- Resolved all dependency and import issues
- Created placeholder modules for missing functionality (agents.js, PublicForm.jsx)
- Fixed component export/import mismatches
- Configured Vite for Replit proxy compatibility
- Set up production deployment with static server

## Tech Stack
- **Frontend**: React 18 + Vite 6
- **UI Framework**: Radix UI + Tailwind CSS + Shadcn/ui
- **Routing**: React Router DOM
- **State Management**: React Hooks
- **Build Tool**: Vite with optimized dependencies
- **Deployment**: Autoscale with static server (serve)

## Project Architecture
```
src/
├── api/           # Base44 SDK integration and entities
├── components/    # Reusable UI components organized by domain
├── pages/         # Application pages and layouts
├── hooks/         # Custom React hooks
├── lib/           # Utility functions
└── utils/         # Additional utilities
```

## Development Setup
- **Port**: 5000 (configured for Replit)
- **Host**: 0.0.0.0 (allows proxy access)
- **Hot Reload**: Enabled via Vite HMR
- **Path Aliases**: `@/` maps to `src/`

## Key Features
- Church management dashboard
- Event planning and registration
- Giving and donation tracking
- Member database and communication
- Social media integration
- AI-powered features
- Mobile-responsive design

## User Preferences
- Uses modern React patterns with hooks
- Prefers component-based architecture
- Tailwind CSS for styling consistency
- Modular file organization by feature domain

## Production Deployment
- **Build Command**: `npm run build`
- **Runtime**: Static server with SPA routing support
- **Port**: Dynamic ($PORT variable)
- **Type**: Autoscale deployment

## Known Limitations
- Agent SDK functionality is stubbed (placeholder implementation)
- Some advanced features may require additional API configuration
- Authentication integration may need environment-specific setup