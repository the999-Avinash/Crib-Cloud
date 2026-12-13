# Crib Cloud

### Cloud-enabled rental property management platform

**Flagship B.Tech major project — Avinash Dubey**

![Next.js](https://img.shields.io/badge/Next.js-15-000000) ![TypeScript](https://img.shields.io/badge/TypeScript-3178C6) ![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1) ![AWS](https://img.shields.io/badge/AWS-Cloud-FF9900)

## Overview

Crib Cloud brings rental property discovery and management into a single full-stack application. Its domain model connects properties, tenants, managers, rental applications, leases and payment records.

## Engineering highlights

- Property catalog with amenities, pricing, images and location information.
- Tenant and manager domains with role-specific API middleware.
- Relational data models for applications, leases, favorites and payment records.
- Geographic coordinates backed by PostgreSQL and PostGIS.
- Cloud-oriented dependencies for authentication, object storage and map interfaces.

These highlights reflect the inspected source and database schema; end-to-end functionality has not been independently tested.

## Technology stack

| Layer | Technologies |
| --- | --- |
| Frontend | Next.js 15, React 19, TypeScript, Tailwind CSS |
| State and interfaces | Redux Toolkit, Radix UI, Framer Motion |
| Backend | Node.js, Express 5, TypeScript |
| Database | PostgreSQL, PostGIS, Prisma |
| Cloud and maps | AWS Amplify, AWS S3 SDK, Mapbox GL |

## Architecture

```mermaid
flowchart LR
    A[Next.js client] --> B[Express API]
    B --> C[Prisma]
    C --> D[(PostgreSQL / PostGIS)]
    A -. cloud dependencies .-> E[AWS Amplify / Mapbox]
    B -. storage SDK .-> F[AWS S3]
```

## Repository structure

```text
Crib-Cloud/
├── client/              Next.js application
│   ├── src/app/         Application pages
│   └── package.json
├── server/              Express API
│   ├── src/index.ts     Server entry point
│   ├── prisma/schema.prisma
│   └── package.json
└── README.md
```

## Local development

Prerequisites: Node.js compatible with Next.js 15, npm, PostgreSQL with PostGIS, and the relevant cloud configuration.

```bash
git clone https://github.com/the999-Avinash/Crib-Cloud.git
cd Crib-Cloud/server
npm install
```

Copy `server/.env.example` to `server/.env`. Configure `DATABASE_URL`, `PORT`, `COGNITO_ISSUER` and `COGNITO_CLIENT_ID` with your own development values, plus any cloud settings required by the source. Never commit credentials. Review the database migrations and apply them to a development database before starting the server.

```bash
npm run prisma:generate
npm run dev
```

In another terminal, from the repository root:

```bash
cd client
npm install
npm run dev
```

The client normally starts at http://localhost:3000. Review client-side API and cloud configuration before using the application.

## API route groups

| Route | Domain |
| --- | --- |
| /properties | Property catalog |
| /tenants | Tenant operations (tenant middleware) |
| /managers | Manager operations (manager middleware) |
| /applications | Rental applications |
| /leases | Lease operations |

## Engineering checks

GitHub Actions runs dependency installation, Prisma generation, TypeScript checks, server compilation and authentication smoke tests. A separate dependency security audit checks client and server production dependency trees; high/critical findings fail that workflow. A green engineering check does not establish deployment readiness. Run `node --test tests/*.test.cjs` from `server/` after installing dependencies. Check the Actions tab for actual results.

## Project status

Source and architecture inspected; local build, cloud configuration, security review and end-to-end tests remain unverified. No live deployment is claimed.

## Author

**Avinash Dubey** — iOS Developer | Full-Stack Developer | AI Engineering

[GitHub](https://github.com/the999-Avinash) · [Portfolio source](https://github.com/the999-Avinash/portfolio)

Original contributor credits and applicable third-party licenses remain respected.
