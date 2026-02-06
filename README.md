# Restaurant Order Management System

A prototype application for restaurant table ordering, staff management, and desk management.
Built with **Next.js 14**, **Prisma**, **PostgreSQL**, and **Tailwind CSS**.

## Features

-   **Manager Dashboard**: Manage tables, QR codes, menu items, and view active orders.
-   **Staff Interface**: View active orders, confirm/deliver items, serve customer requests, and verify OTPs.
-   **Customer Interface**: Scan QR (simulated), register with Phone/OTP, view menu, cart, and place orders.
-   **Realtime Updates**: Polling mechanism implemented for live updates.

## Prerequisites

-   Node.js 18+
-   Docker & Docker Compose

## Setup Instructions

1.  **Install Dependencies**
    ```bash
    npm install
    ```

2.  **Start Database**
    ```bash
    docker compose up -d
    ```

3.  **Run Migrations**
    ```bash
    npx prisma migrate dev --name init
    ```

4.  **Seed Database**
    ```bash
    npx ts-node prisma/seed.ts
    ```

5.  **Start Development Server**
    ```bash
    npm run dev
    ```

## Usage Guide

### Manager
-   Go to `http://localhost:3000/manager`
-   Create Tables (e.g. Table 1, Table 2).
-   Add Menu Items.
-   Click "Print QR" to see the customer link.

### Customer
-   Simulate a scan by visiting: `http://localhost:3000/customer?table=1`
-   Enter Name & Phone.
-   Get OTP from **Staff Dashboard**.
-   Verify OTP and start ordering.

### Staff
-   Go to `http://localhost:3000/staff`
-   View "Active Tables" to see OTPs for new customers.
-   Confirm orders and mark them as Delivered.
-   Respond to customer requests (Bill/Call Waiter).

## Tech Stack
-   **Framework**: Next.js 14 (App Router)
-   **Database**: PostgreSQL
-   **ORM**: Prisma
-   **Styling**: Tailwind CSS
-   **State**: Server Actions + Polling
