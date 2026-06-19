# Sistem POS & Sales Analytics Dashboard

Centralized Sales Analytics Dashboard for F&B business networks. This application provides real-time transactional monitoring, geographic contributions, store maturity analysis, and target configurations across all regions and branches.

## 🚀 Architecture Overview

This project consists of:
1. **Frontend**: React (v19) + TypeScript + Tailwind CSS (v3) + Recharts + Vite.
2. **Backend**: Express + TypeScript + SQLite3 + JWT.

## ⚙️ Security (DevSecOps Best Practices)
- **Row-Level Security (RLS)**: Token payloads govern the database query parameters (C-Level has global access; Regional Managers are locked to region; Branch Managers are locked to branch).
- **Security Audits**: Real-time SQLite storage is decoupled and excluded from version control via `.gitignore`.
- **Environment Isolation**: Configured templates for secrets and token signing (`.env.example`).

---

## 🛠️ Setup & Running Locally

### 1. Prerequisite
Ensure [Node.js](https://nodejs.org/) is installed on your computer.

### 2. Backend Setup
1. Open a terminal and navigate to the `backend` folder.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Copy `.env.example` to `.env` and set your secure configurations:
   ```bash
   cp .env.example .env
   ```
4. Start the development server (runs on port `3001`):
   ```bash
   npm run dev
   ```
   *Note: On startup, the server automatically boots, creates, and seeds a local `database.sqlite` file with 12 months of mock data.*

### 3. Frontend Setup
1. Open another terminal and navigate to the `frontend` folder.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the Vite development server (runs on port `5173`):
   ```bash
   npm run dev
   ```
4. Access the web app in your browser at `http://localhost:5173/`.

---

## 👥 Default User Accounts
Use these usernames to test the different access locks (default password is `password123`):
- **Budi (C-Level / Direktur)**: Global dashboard metrics, regional analytics, target configurations.
- **Siti (Regional Manager - Jabodetabek)**: Locked to REG-01 (Jabodetabek).
- **Andi (Branch Manager - JKT-Sudirman Central)**: Locked to BR-001 branch.
