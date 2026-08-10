# BudgetNest

BudgetNest is a self-hosted personal budgeting application focused on privacy, bank synchronization, and practical budgeting automation.

I built it to explore the full lifecycle of a privacy-conscious financial application: importing external transaction data, keeping budgeting data isolated by profile, automating repetitive categorization work, and protecting sensitive credentials in a self-hosted deployment.

## Major features

- Profile-isolated budgeting and transaction data
- Plaid bank linking with cursor-based transaction synchronization
- Rule-based transaction auto-categorization
- Recurring transaction generation
- Budget planning, transaction search, reporting, and CSV export
- Authentication and protected API routes
- Containerized self-hosted deployment with Docker

## Tech stack

**TypeScript · React · Next.js · Prisma · SQLite · Plaid · Docker**

## Engineering highlights

- Plaid synchronization processes added, modified, and removed transactions in a cursor loop and persists the latest sync cursor.
- Monetary values are stored as integer cents to avoid floating-point errors in budget calculations.
- Sensitive Plaid access tokens are encrypted at rest with AES-256-GCM; encryption keys and API credentials are supplied through environment variables.
- Sessions use encrypted `iron-session` cookies, household passwords are hashed with bcrypt, and profile ownership is verified at protected API boundaries.
- CSRF origin checks, login rate limiting, security headers, and restricted container/runtime settings provide additional defense in depth.
- Prisma provides the application data layer over SQLite while Next.js route handlers expose the application's API surface.

## Project status

BudgetNest is **actively under development** as a self-hosted personal project. It is not presented as a production-scale financial platform; the project is primarily a hands-on exploration of full-stack application design, data synchronization, security, and deployment.
