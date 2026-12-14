# Standby - Your backend is not ready. Your APIs are.

**A configurable API mocking and backend simulation tool for developers.**

Standby allows developers to define their backend APIs in a structured configuration and simulate a working server without implementing the actual backend. It accepts real HTTP requests, validates incoming data, and returns predefined responses based on user-defined configurations.

Whether you're building a frontend, testing API integrations, or developing an application before its backend is ready, Standby provides a flexible environment to simulate backend behaviour.

## Features

- **Structured API Configuration:** Define endpoints, HTTP methods, request requirements, status codes, and response bodies in an organized format.
- **Request Validation:** Specify required fields, expected data types, and allowed values to validate incoming requests.
- **HTTP Request Handling:** Accept and process real HTTP requests across supported methods such as GET, POST, PUT, PATCH, and DELETE.
- **Predefined Responses:** Return custom JSON responses and HTTP status codes for configured endpoints.
- **Network Latency Simulation:** Configure artificial delays to simulate real-world network conditions.
- **Error Simulation:** Define error responses and simulate different failure scenarios.
- **Unknown Endpoint Handling:** Handle requests to undefined routes with appropriate error responses.

## How It Works

1. **Define APIs:** Configure your endpoints, HTTP methods, validation rules, and expected responses.
2. **Start the Server:** Standby reads your configuration and starts a simulated backend server.
3. **Send Requests:** Your frontend or API client sends HTTP requests to the server.
4. **Validate Requests:** Standby checks incoming data against the configured validation rules.
5. **Return Responses:** Based on the request and validation results, Standby returns the predefined response or an appropriate error.

## Configuration Storage

When Standby is started, it automatically creates a `.standby` directory in the project's root (working) directory.

This directory stores API configurations as YAML (`.yml`) files, allowing users to define and manage their API endpoints, request validation rules, and predefined responses.

```text
.standby/
├── config.yml
└── rest/
    ├── get.yml
    ├── post.yml
    ├── put.yml
    ├── patch.yml
    └── delete.yml
```

- **`config.yml`** – Stores general Standby configuration.
- **`rest/`** – Contains REST API definitions organized by HTTP method, with separate YAML files for GET, POST, PUT, PATCH, and DELETE requests.

These configuration files are used by the Standby API server to simulate the defined endpoints and their behaviour.

## Use Cases

- Develop frontend applications without waiting for backend development.
- Test API integrations using predictable responses.
- Validate frontend request payloads.
- Simulate slow network conditions and API failures.
- Prototype application workflows before implementing actual backend services.

## Getting Started

### Prerequisites

- [bun](https://bun.com/): Javascript runtime

### 1. Clone the Repository

```bash
git clone <repository-url>
cd Standby
```

### 2. Install Dependencies

Install dependencies for the entire monorepo:

```bash
bun install
```

### 3. Run the Applications

Standby consists of two applications:

- **API (`apps/api`):** Hono backend server responsible for simulating configured APIs, handling HTTP requests, validating payloads, and returning predefined responses.
- **Dashboard (`apps/dashboard`):** Next.js frontend application that provides the GUI for users to create, configure, and manage their API definitions.

Run the applications independently:

**Start the API backend:**

```bash
bun run dev:api
```

**Start the Dashboard frontend:**

```bash
bun run dev:ui
```

**To run the both at once:**
```bash
bun run dev
```

### Project Structure

```text
Standby/
├── apps/
│   ├── api/          # Hono backend - API simulation server
│   └── dashboard/    # Next.js frontend - Configuration GUI
├── packages/         # Shared packages and configurations
├── package.json
└── turbo.json
```

*Both applications can be run independently during development.*

## Tech Stack

| Technology | Purpose |
|---|---|
| **Bun** | JavaScript runtime and package manager |
| **Turborepo** | Monorepo management and task orchestration |
| **Hono** | Backend API server and HTTP request handling |
| **Next.js** | Frontend dashboard and GUI |
| **TypeScript** | Type-safe development |
| **Node.js-compatible ecosystem** | Supporting development tools and libraries |



