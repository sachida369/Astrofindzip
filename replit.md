# WitchCard.Shop - Astrology Website

## Overview

WitchCard.Shop is a full-stack astrology website built with React and Express that provides personalized astrological services including daily horoscopes, birth charts, past life readings, and love compatibility reports. The application features a modern neon-themed UI with interactive forms for collecting birth data and integrates with Prokerala API for authentic readings and Razorpay for secure payments.

## Recent Changes (January 12, 2025)

- ✅ Integrated real Prokerala API with proper authentication
- ✅ Implemented authentic Razorpay payment gateway
- ✅ Enhanced mock data as fallback for API reliability  
- ✅ Updated results display with detailed astrological information
- ✅ Added API source indicators and professional styling

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **React with TypeScript**: Modern component-based architecture using functional components and hooks
- **Styling**: TailwindCSS with custom neon theme variables and shadcn/ui component library for consistent UI elements
- **State Management**: React Query (TanStack Query) for server state management and caching
- **Routing**: Wouter for lightweight client-side routing
- **Forms**: React Hook Form with Zod validation for type-safe form handling
- **Build Tool**: Vite for fast development and optimized production builds

### Backend Architecture
- **Node.js with Express**: RESTful API server using TypeScript for type safety
- **Database**: PostgreSQL with Drizzle ORM for type-safe database operations and migrations
- **API Design**: RESTful endpoints for astrology services and payment processing
- **Mock Services**: Development-friendly mock implementations for payment processing
- **Session Management**: Express session handling with PostgreSQL session store

### Data Storage Solutions
- **PostgreSQL Database**: Primary data store using Neon serverless PostgreSQL
- **Drizzle ORM**: Type-safe database schema and query builder
- **Schema Design**: 
  - Users table for authentication
  - Readings table storing astrology service requests and results
  - JSON fields for flexible birth data and reading results storage
- **In-Memory Storage**: Fallback storage implementation for development

### Authentication and Authorization
- **Session-based Authentication**: Server-side session management
- **User Management**: Registration and login system with username/password
- **Authorization**: Service access control based on payment status

### External Dependencies
- **Neon Database**: Serverless PostgreSQL hosting
- **Shadcn/ui**: Pre-built accessible React components
- **Radix UI**: Headless UI primitives for complex interactions
- **TailwindCSS**: Utility-first CSS framework
- **Axios**: HTTP client for API requests
- **Zod**: Runtime type validation and schema parsing
- **React Query**: Server state management and caching
- **Mock Payment System**: Development placeholder for payment processing (designed to integrate with Razorpay in production)

The architecture follows a modern full-stack pattern with clear separation between client and server concerns, type safety throughout the stack, and a modular component structure that supports both free and premium astrological services.