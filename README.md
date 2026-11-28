# Lab 4: Secure Connect and Communication Platform

## Run
    npm install
    cp .env.example .env      # Windows: copy .env.example .env
    npm start

Edit `.env`: set a long JWT_SECRET. No MongoDB? Set `MONGO_URI=` (empty).

## API
| Method | URL | Access | Body |
|---|---|---|---|
| POST | /api/auth/signup | public | username, email, password |
| POST | /api/auth/login | public | email, password |
| GET | /api/profile | token | |
| GET | /api/admin/users | admin | |
| POST | /api/notes | token | title, content |
| GET | /api/notes, /api/notes/:id | owner | |
| PUT | /api/notes/:id | owner | title and/or content |
| DELETE | /api/notes/:id | owner | |

Protected routes need the header `Authorization: Bearer <token>`.

## Demo in Postman (take screenshots)
1. Sign up: `{"username":"asha","email":"asha@example.com","password":"secret123"}` -> 201
2. Log in with the same email and password -> 200 and a token
3. GET /api/notes without a token -> 401
4. GET /api/notes with the token -> 200
5. Create, update and delete a note
6. GET /api/admin/users as asha -> 403. Sign up and log in as admin@example.com -> 200
7. Open http://localhost:3000 in two tabs, paste a token in each, and chat

## Concepts (for viva)
- **Authentication** checks identity (`authenticate`); **authorization** checks permission (`authorize`, note ownership).
- **bcrypt** stores a salted, slow hash, never the password.
- **JWT** is signed, not encrypted, so it holds no secrets. The server keeps no session.
- **Socket.IO** keeps a two-way connection; the JWT is checked during the handshake.
- **EventEmitter** (`events.js`) separates logging from business logic.
- **dotenv** keeps secrets in `.env`, which `.gitignore` excludes.
