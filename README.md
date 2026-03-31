# AI Code Reviewer (Next.js + NestJS + Ollama)

A full-stack, event-driven AI Code Review application. This platform connects to your GitHub repositories, listens for Pull Requests (via Webhooks or manual UI triggers), and automatically generates comprehensive code reviews using a local, privacy-first AI model (Ollama).

## 🚀 Architecture Stack

* **Frontend:** Next.js 15 (App Router), TailwindCSS, React Query
* **API Layer:** tRPC (proxied from Next.js to NestJS)
* **Backend:** NestJS (REST API + Microservice Worker)
* **Database:** PostgreSQL (via Prisma ORM)
* **Message Broker:** RabbitMQ
* **AI Engine:** Ollama (Local LLM `qwen2.5:7b-instruct`)
* **Authentication:** Better Auth (GitHub OAuth)

---

## 🏗 System Data Flow

1. User logs in to Next.js using GitHub OAuth.
2. User clicks "Review PR" or GitHub fires a Pull Request Webhook.
3. Next.js proxies the request to the NestJS Backend.
4. NestJS emits a `review.requested` event directly into RabbitMQ.
5. A NestJS Background Worker consumes the event, fetches the raw git diff from GitHub, and parses the changes.
6. The Worker pipes the code directly to your local **Ollama AI Container** ensuring absolute data privacy.
7. The AI returns a structured JSON summary, risk score, and line-by-line comments which are saved back to Postgres.
8. The Next.js frontend instantly updates with the AI grading.

---

## 🛠 Local Setup Instructions

### 1. Prerequisites
Ensure you have the following installed natively:
- [Node.js](https://nodejs.org/) (v20+)
- [pnpm](https://pnpm.io/)
- [Docker Desktop](https://www.docker.com/products/docker-desktop)

### 2. Environment Variables
Copy `.env.example` to `.env` in the root directory. You will need to fill in:
```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/ai_pr_reviewer?schema=public"
BETTER_AUTH_SECRET="super-secret-string-here"
BETTER_AUTH_URL="http://localhost:3000"

# Create an OAuth App in GitHub Developer Settings (Callback: http://localhost:3000/api/auth/callback/github)
GITHUB_CLIENT_ID="..."
GITHUB_CLIENT_SECRET="..."
```
*Note: Make sure to copy this exact `.env` file into the `/backend` folder as well!*

### 3. Spin up Docker Infrastructure
This starts your PostgreSQL Database, RabbitMQ Broker, and Ollama AI Daemon cleanly in the background.
```bash
docker compose up -d db rabbitmq ollama
```

### 4. Database Setup
Push the structured Prisma schema to your newly created Docker PostgreSQL database.
```bash
npx prisma generate
npx prisma db push
```

### 5. Download the AI Model
Since Ollama is sitting empty, pull the 4.7GB `qwen2.5:7b-instruct` model inside the container.
```bash
docker compose exec ollama ollama run qwen2.5:7b-instruct
```
*(Wait for the download to hit 100%. Type `/bye` to exit the prompt once it finishes).*

### 6. Start the NestJS Backend Worker
Open a terminal, install dependencies, and start the processing microservice.
```bash
cd backend
pnpm install
pnpm run start:dev
```

### 7. Start the Next.js Frontend
Open a new terminal at the project root, install dependencies, and start the Next.js UI web server.
```bash
pnpm install
pnpm run dev
```

Navigate to **`http://localhost:3000`** in your browser to log in, link a repository, and start kicking off blazing-fast local AI code reviews!

---

## 🐞 Helpful Docker Commands

- **Check if Model is Loaded:** `docker compose exec ollama ollama ps`
- **Watch Backend AI Logs:** `docker compose logs -f ollama`
- **RabbitMQ Dashboard:** `http://localhost:15672` (guest/guest)
