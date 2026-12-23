# Q&A Forum API

A REST API for a simple Q&A forum, built for RevoU Code Challenge #2. Users can register, log in and post discussion threads. Everyone can read threads, but only the owner of a thread can update or delete it.

## Technology stack

- Node.js, NestJS 11 and TypeScript
- PostgreSQL with Prisma ORM 7
- JWT authentication (Passport) and bcrypt password hashing
- Swagger / OpenAPI documentation
- Jest and Supertest

## Architecture

Code is grouped by feature, and each request follows the same path:

```text
Controller → Service → Repository → Prisma → PostgreSQL
```

```text
src/
├── auth/       # Register, login, JWT strategy and guard
├── users/      # Public user profile
├── threads/    # Thread CRUD and ownership checks
├── prisma/     # Database connection
├── validation.pipe.ts
├── app.module.ts
└── main.ts
```

- **Controller**: receives the request and returns the response.
- **Service**: contains the business rules, such as ownership checks.
- **Repository**: runs the database queries.

One user can have many threads (`Thread.userId` → `User.id`).

## Prerequisites

- Node.js 22 (22.12+) or 24+
- npm
- A running PostgreSQL server

## Installation

1. Clone the repository, open its folder and install the dependencies:

   ```bash
   npm install
   ```

2. Copy the environment file. On Windows Command Prompt, use `copy` instead of `cp`.

   ```bash
   cp .env.example .env
   ```

3. Fill in `.env`:

   | Variable            | Description                                                   |
   | ------------------- | ------------------------------------------------------------- |
   | `PORT`              | Port used by the API (default `3000`)                         |
   | `DATABASE_URL`      | PostgreSQL connection string                                  |
   | `TEST_DATABASE_URL` | Separate database for E2E tests; its name must end in `_test` |
   | `JWT_SECRET`        | Long random secret used to sign JWT tokens                    |

4. Create the tables and generate Prisma Client:

   ```bash
   npx prisma migrate deploy
   npx prisma generate
   ```

5. Add the sample data (optional):

   ```bash
   npx prisma db seed
   ```

6. Start the API:

   ```bash
   npm run start:dev
   ```

The API runs at `http://localhost:3000/api`.

## Sample data

The seed adds the two users (`U001`, `U002`) and three threads (`T101`, `T102`, `T103`) from the assignment. After seeding an empty database, the next user is `U003` and the next thread is `T104`.

| Username  | Email                 | Password       |
| --------- | --------------------- | -------------- |
| `johndoe` | `johndoe@example.com` | `Password123!` |
| `janedoe` | `jane@example.com`    | `Password123!` |

The seed can be run more than once. It only adds missing records and never updates or deletes existing ones. If one of these emails is already registered, that account keeps its current password. These accounts are for local demos only.

To start again with only the sample data, reset the local database and seed it. **This permanently deletes all data in the `DATABASE_URL` database**, so never run it on a production database.

```bash
npx prisma migrate reset
npx prisma db seed
```

## ID format

PostgreSQL sequences create the IDs automatically, so clients never send one.

| Data   | Format                       | First automatic ID |
| ------ | ---------------------------- | ------------------ |
| User   | `U001`, `U002`, ..., `U1000` | `U003`             |
| Thread | `T101`, `T102`, ..., `T1000` | `T104`             |

- `U001`-`U002` and `T101`-`T103` are reserved for the sample data.
- Numbers can be skipped, for example after a failed insert. This is normal for sequences.
- `npx prisma db seed` also sets the sequences to continue from the highest existing ID.

### Upgrading a database that still uses UUIDs

The migration `use_sequential_ids` renames existing IDs and keeps all accounts, password hashes and threads.

1. Stop the API and back up the database.
2. Run `npx prisma migrate deploy`, then `npx prisma generate`.
3. Start the API and log in again, because older tokens still contain the old user ID.

## API endpoints

| Method | Endpoint                  | Description           | Auth       |
| ------ | ------------------------- | --------------------- | ---------- |
| POST   | `/api/auth/register`      | Register a new user   | No         |
| POST   | `/api/auth/login`         | Log in and get a JWT  | No         |
| GET    | `/api/users/:id`          | View a public profile | No         |
| POST   | `/api/threads`            | Create a thread       | Yes        |
| GET    | `/api/threads`            | List all threads      | No         |
| GET    | `/api/threads/my-threads` | List your own threads | Yes        |
| GET    | `/api/threads/:id`        | View one thread       | No         |
| PUT    | `/api/threads/:id`        | Update a thread       | Owner only |
| DELETE | `/api/threads/:id`        | Delete a thread       | Owner only |

For protected endpoints, send the token from the login response:

```text
Authorization: Bearer <access_token>
```

| Status | Meaning                                       |
| ------ | --------------------------------------------- |
| 400    | Invalid input or email already registered     |
| 401    | Wrong login details, or missing/invalid token |
| 403    | The thread belongs to another user            |
| 404    | User or thread not found                      |
| 500    | Unexpected server error                       |

## Build and test

```bash
npm run build        # Build the project
npm run start:prod   # Run the build
npm test             # Unit tests
npm run test:e2e     # End-to-end tests
```

The end-to-end tests use only the database in `TEST_DATABASE_URL`, never the one in `DATABASE_URL`. The test command creates and migrates that database automatically and stops if its name does not end in `_test`.

## Swagger documentation

Open `http://localhost:3000/docs` while the API is running. To try protected endpoints, log in, click **Authorize** and paste the `access_token`.

![Swagger overview](docs/screenshots/00-overview.png)

### Authentication

**POST /api/auth/register**

![Register](docs/screenshots/01-register.png)

**POST /api/auth/login**

![Login](docs/screenshots/02-login.png)

### Users

**GET /api/users/:id**

![User profile](docs/screenshots/03-user-profile.png)

### Threads

**POST /api/threads**

![Create thread](docs/screenshots/04-create-thread.png)

**GET /api/threads**

![List threads](docs/screenshots/05-list-threads.png)

**GET /api/threads/my-threads**

![My threads](docs/screenshots/06-my-threads.png)

**GET /api/threads/:id**

![Thread detail](docs/screenshots/07-thread-detail.png)

**PUT /api/threads/:id**

![Update thread](docs/screenshots/08-update-thread.png)

**DELETE /api/threads/:id**

![Delete thread](docs/screenshots/09-delete-thread.png)
