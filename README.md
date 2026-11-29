<div align="center">

# JWT Auth Express

A minimal Express.js app that shows stateless authentication with JSON Web Tokens: issue a token at login, then verify it on protected routes.

![Node.js](https://img.shields.io/badge/Node.js-339933?style=flat-square&logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-000000?style=flat-square&logo=express&logoColor=white)
![JWT](https://img.shields.io/badge/JWT-000000?style=flat-square&logo=jsonwebtokens&logoColor=white)
![License](https://img.shields.io/badge/license-MIT-blue?style=flat-square)

</div>

## Overview

A personal learning project covering the core JWT flow in Express. `POST /login` signs a short-lived access token for the submitted username. An `authenticateToken` middleware checks the `Authorization: Bearer <token>` header before allowing access to `/posts`, which returns only that user's posts. Users and posts are hard-coded in memory, and the password field is not checked; the focus is on token issuing and verification.

## Features

- `POST /login` issues an HMAC-signed JWT (`jsonwebtoken`) with a 15-second expiry and `issuer: "patric"`
- Bearer-token middleware returns `401` when no token is sent and `403` when the token is invalid or expired
- `GET /posts` returns posts filtered by the username inside the token
- EJS login form at `GET /login` that accepts JSON or form-encoded bodies
- Token secret loaded from the environment with `dotenv`
- `requests.rest` with ready-made requests for the VS Code REST Client

## Tech Stack

| Layer | Technology |
|-------|------------|
| Server | Node.js, Express 4 |
| Auth | jsonwebtoken 9 |
| Views | EJS |
| Config / tooling | dotenv, nodemon |

## Getting Started

### Prerequisites
- Node.js and npm

### Installation & Run
```bash
git clone https://github.com/patricnilackshan/JWT-Auth-Express.git
cd JWT-Auth-Express
npm install

# Generate a secret and save it to .env
node -e "console.log('ACCESS_TOKEN_SECRET=' + require('crypto').randomBytes(64).toString('hex'))" > .env

npm run dev
```

The server runs on http://localhost:3001.

### Configuration

| Variable | Description |
|----------|-------------|
| `ACCESS_TOKEN_SECRET` | Secret used to sign and verify access tokens (required) |

## Usage

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/login` | None | Login form (EJS) |
| POST | `/login` | None | Body `{ "username": "Patric" }` returns `{ "accessToken": "..." }` |
| GET | `/posts` | Bearer token | Posts belonging to the token's user |
| GET | `/home` | None | Plain-text home page |

```http
POST http://localhost:3001/login
Content-Type: application/json

{ "username": "Patric", "password": "1234" }

###

GET http://localhost:3001/posts
Authorization: Bearer <YOUR_ACCESS_TOKEN>
```

Tokens expire after 15 seconds, so call `/posts` right after logging in. Sample users with posts: `Patric` and `John`.

## Project Structure

```
JWT-Auth-Express/
├── server.js        # Express app, JWT middleware and routes
├── views/
│   └── login.ejs    # Login form
├── requests.rest    # Sample HTTP requests
└── package.json
```

## License

Distributed under the MIT License. See [`LICENSE`](LICENSE) for details.

## Author

**Patric Nilackshan** — [GitHub](https://github.com/patricnilackshan) · [LinkedIn](https://linkedin.com/in/patricnilackshan)
