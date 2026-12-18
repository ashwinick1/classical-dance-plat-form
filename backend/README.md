# Classical Dance Platform API

NestJS + Prisma + MySQL starter.

1. Install Node.js LTS and MySQL.
2. Run `npm install`.
3. Copy `.env.example` to `.env` and update the MySQL password and JWT secret.
4. Create database `classical_dance` in MySQL.
5. Run `npx prisma generate`.
6. Run `npx prisma migrate dev --name init`.
7. Run `npm run start:dev`.

Base URL: `http://localhost:3000/api`

Endpoints: `POST /auth/register`, `POST /auth/login`.
OTP delivery, password reset, SMS/email providers and production hardening are not included yet.
