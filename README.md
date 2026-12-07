# Rweezy - Multi-Service Delivery Platform

Rweezy is a full-stack delivery marketplace for food delivery, grocery delivery, ride booking, and package transfer. The project includes role-based experiences for customers, riders, delivery partners, restaurant managers, grocery store managers, and admins.

The platform consists of four main components:
- **Web Application**: React 19 frontend with TypeScript, Vite, TanStack Router, TanStack Query, and Tailwind CSS 4
- **Android Application**: Native Kotlin app with Jetpack Compose UI
- **Backend**: Rust API server built with Actix Web and SQLx, backed by PostgreSQL, with JWT auth, WebSockets, FCM push, and OpenStreetMap routing
- **WhatsApp Sidecar**: Node.js service using Baileys to send OTP codes and notifications via WhatsApp

## Tech Stack

| Area | Tools |
| --- | --- |
| Web Frontend | React 19, TypeScript, Vite, TanStack Router, TanStack Query |
| Mobile App | Kotlin, Jetpack Compose, Android Jetpack, Material Design 3 |
| UI (Web) | Tailwind CSS 4, Radix UI primitives, lucide-react, sonner, shadcn/ui components |
| Maps | Leaflet maps, OpenStreetMap tiles, geocoding and reverse geocoding |
| Forms | React Hook Form, Zod validation |
| Backend | Rust, Actix Web, SQLx, JWT, Actix WebSockets |
| Database | PostgreSQL (schema: `rweezy`) |
| WhatsApp | Node.js, Baileys, Express |

## Getting Started

### Prerequisites

- Node.js 20+
- Rust toolchain (`rustup`, `cargo`)
- Native build tools: `build-essential`, `pkg-config`, `libssl-dev` (Debian/Ubuntu)
- PostgreSQL 14+
- No Mapbox token required
- (Optional) WhatsApp account for OTP and notifications

### Automated setup (recommended)

From the repository root:

```bash
chmod +x setup.sh
./setup.sh
```

This script installs missing tools, creates the database and `.env`, installs frontend and sidecar dependencies, fetches Rust crates, and starts the backend, WhatsApp sidecar, and frontend.

Useful flags:

```bash
./setup.sh --setup-only      # configure and install without starting services
./setup.sh --skip-install    # reuse existing dependencies
./setup.sh --skip-env        # skip .env creation/update
```

### Manual setup

1. **Clone the repository**

2. **Install dependencies**

   ```bash
   cd frontend && npm install && cd ..
   cd backend-rust/whatsapp-sidecar && npm install && cd ../..
   ```

3. **Configure the environment**

   ```bash
   cp .env.example .env
   ```

   Set at least:

   ```dotenv
   DATABASE_URL="postgresql://user:password@localhost:5432/rweezy"
   JWT_SECRET="your-secret-key"
   ```

4. **Create the database**

   ```bash
   createdb rweezy
   ```

   Tables are created automatically when the backend starts (SQLx migrations).

5. **Run the services** (see below)

## Running the Rust Backend

The backend lives in `backend-rust/` and runs on `http://127.0.0.1:4000` by default.

```bash
cd backend-rust
cargo run
```

On startup the backend will:

1. Load `.env` (from `backend-rust/` or any parent directory, so the repo-root `.env` works).
2. Connect to PostgreSQL using `DATABASE_URL`.
3. Apply all migrations in `backend-rust/migrations/` automatically.
4. Listen on `BACKEND_HOST`:`BACKEND_PORT` and serve the API under `/api` plus WebSockets at `/ws`.

Verify it is running:

```bash
curl http://127.0.0.1:4000/api/health
```

For a production build:

```bash
cd backend-rust
cargo build --release
./target/release/backend-rust
```

Optional auto-reload during development:

```bash
cargo install cargo-watch
cargo watch -x run
```

### Backend environment variables

| Variable | Description | Default |
| --- | --- | --- |
| `DATABASE_URL` | PostgreSQL connection string | `postgresql://postgres:postgres@localhost:5432/rweezy` |
| `JWT_SECRET` | Secret used to sign JWTs | dev fallback |
| `BACKEND_HOST` | Bind address | `127.0.0.1` |
| `BACKEND_PORT` | API port | `4000` |
| `DATABASE_MAX_CONNECTIONS` | SQLx connection pool size | `10` |
| `COOKIE_SECURE` | Set `true` when serving over HTTPS | `false` |
| `WHATSAPP_SIDECAR_PORT` | Port of the WhatsApp sidecar | `4001` |
| `INTERNAL_TOKEN` | Shared secret between backend and sidecar | dev fallback |
| `FCM_PROJECT_ID` | Firebase project for push notifications | unset |
| `GOOGLE_APPLICATION_CREDENTIALS` | Path to Firebase service-account JSON | unset |

### WhatsApp sidecar (optional)

OTP and WhatsApp notifications are delivered through a small Node.js sidecar:

```bash
cd backend-rust/whatsapp-sidecar
npm install
npm start
```

On first run, scan the QR code printed in the terminal with WhatsApp (Settings → Linked Devices). The session is stored in `BAILEYS_AUTH_DIR` and reused on later restarts. For local development without WhatsApp, set `WHATSAPP_OTP_DEV_BYPASS="true"` and `WHATSAPP_OTP_DEV_BYPASS_CODE="123456"`.

### Frontend

```bash
cd frontend
npm run dev
```

The frontend runs at `http://127.0.0.1:3000` and talks to the backend at port `4000`.

## Project Structure

```text
.
├── frontend/                 # React + Vite web application
├── backend-rust/             # Rust API server
│   ├── src/
│   │   ├── main.rs           # Entry point, routes, server setup
│   │   ├── config.rs         # Environment configuration
│   │   ├── auth.rs           # JWT and password helpers
│   │   ├── models.rs         # SQLx models
│   │   ├── websocket.rs      # WebSocket broker and handler
│   │   ├── handlers/         # API route handlers
│   │   └── services/         # WhatsApp, FCM, notification services
│   ├── migrations/           # SQLx migrations (applied on startup)
│   ├── scripts/              # Seed and helper SQL
│   └── whatsapp-sidecar/     # Baileys WhatsApp service
├── android/                  # Native Android application
├── setup.sh                  # Automated setup and service launcher
├── .env.example              # Environment template
└── logs/                     # Service logs when started via setup.sh
```

## Core Schema

The backend uses PostgreSQL with all application tables in the `rweezy` schema, managed by SQLx migrations. The main models include:

- `User` and `Profile`: Identity and user metadata
- `UserRole`: RBAC (customer, admin, hotel_manager, grocery_manager, delivery_boy, rider)
- `Restaurant` and `MenuItem`: Catalog for food delivery
- `GroceryStore` and `GroceryItem`: Catalog for grocery delivery
- `FoodOrder`, `GroceryOrder`, `Ride`, `PackageDelivery`: Core business transactions
- `ChatMessage`: Real-time communication during active jobs
- `OrderReview`: Customer feedback
- `PlatformSetting`: Configuration like commission rates

## Real-time Updates

Real-time features such as order tracking and chat use the WebSocket endpoint at `/ws`, served by Actix WebSockets.

- The backend broadcasts events such as `order_updated` and `chat_message`.
- The frontend connects to `ws://127.0.0.1:4000/ws` and listens for updates.

## Authentication

JWT-based authentication is implemented in the Rust backend:

- Passwords are hashed with `bcrypt`.
- JWTs are stored in the `rweezy_access_token` cookie for secure session management.
- Supports phone-first registration with WhatsApp OTP verification.

## Build For Production

```bash
# Build the frontend
cd frontend
npm run build

# Build the Rust backend
cd ../backend-rust
cargo build --release
```

The Rust backend serves the API (`/api/*`) and WebSockets (`/ws`). The built frontend in `frontend/dist/` must be served separately by a static host or reverse proxy.

## Contributing

1. Keep changes scoped to one feature or fix
2. Run formatting and checks before opening a pull request:
   - Frontend: `npm run format`, `npm run lint`, `npm run build`
   - Backend: `cargo fmt`, `cargo clippy`, `cargo test`
3. Add a new migration under `backend-rust/migrations/` when the database schema changes

## License

No license file is currently included in this repository. Add one before distributing or publishing the project.
