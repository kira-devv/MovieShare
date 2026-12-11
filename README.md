*This project has been created as part of the 42 curriculum by kira-devv, Elliot, Abouraouf, 01Cosmos, aferryat.*

# MovieShare

## Team

| Member | Responsible for |
|---|---|
| **ahalaoui** (Ahmed Alaoui) | Authentication: sign up / log in, Google OAuth, 2FA, password reset |
| **asalaoui** (Asmae Alaoui) | Home page: movie discovery, search and filters |
| **eabourao** (Elias) | Profile: user profiles, favorites and statistics |
| **Elliot** (Mahdi) | Chat: friends and real-time chat |
| **aferryat** (Adil) | AI: the AI Discovery assistant (Gemini) |

**MovieShare** is a social web app for movie lovers. Discover movies, rate and review them, build a profile with your favorite movies, actors and directors, chat with your friends in real time, and ask an AI assistant for recommendations.

The frontend is a React single-page app. The backend is split into six small services, each with one job and (when it stores data) its own PostgreSQL database. Everything runs in Docker behind a single nginx HTTPS entry point and starts with one command.

<p align="center">
  <img src="docs/screenshots/home.png" alt="MovieShare home page" width="900">
</p>

---

## Features

- **Accounts**: sign up with email/password or **Google**, optional **2FA** (6-digit code by email), forgot / change password.
- **Discover movies** (TMDB data): search by title, filter by genre / year / minimum rating, sort, paginate.
- **Movie details**: poster, overview, cast, TMDB rating and MovieShare community rating; add to favorites or mark as watched.
- **Reviews**: rate any movie from 1 to 5 stars and write a short review, visible to everyone.
- **Profiles**: avatar, background picture, bio, favorite genres / actors / directors / movies, and a statistics dashboard (movies watched, average rating, rating distribution, top-rated and recent reviews).
- **Friends and live chat**: find users, add / remove friends, see who is online, and chat in real time over WebSocket with full message history.
- **AI Discovery**: a movie assistant (Google Gemini) that streams its answers and remembers the conversation.

---

## Screenshots

All screenshots below are taken from the app running locally with real data (demo users, reviews, friends and messages).

### Log in

Log in with your email and password, or with Google. If 2FA is turned on for your account, a popup asks for a 6-digit code after this step.

![Login](docs/screenshots/login.png)
*The login page: email / password, **Forgot password?**, **Continue with Google**, and a link to create an account.*

### Google sign-in (OAuth)

Click **Continue with Google** on the login page. You are sent to Google's sign-in page; after you accept, Google sends you back to MovieShare and you are logged in. The first time you sign in with Google, a MovieShare account and profile are created for you automatically.

![Google OAuth](docs/screenshots/google-oauth.png)
*Google's sign-in page, opened by the **Continue with Google** button.*

### Forgot password

1. Click **Forgot password?** on the login page and enter your email.
2. A 6-digit code is sent to your email (valid for 3 minutes). Type it in.
3. Choose your new password. All your old sessions are logged out for safety.

![Forgot password](docs/screenshots/forgot-password.png)
*Step 1: enter your email and click **Send code**.*

### Two-factor authentication (2FA): enable / disable

2FA is turned on or off with a single button at the bottom of **Profile Settings**. When 2FA is enabled, your password alone is not enough to log in: a 6-digit code is emailed to you and you must type it in the popup to finish logging in.

![2FA disabled](docs/screenshots/settings-2fa-disabled.png)
*2FA is **Disabled** (red button): you log in with your password only. Click the button to enable it.*

![2FA enabled](docs/screenshots/settings-2fa-enabled.png)
*2FA is **Enabled** (green button): a code is required at every login. Click the button again to disable it.*

### Search with filters

Science Fiction, 7+ rating, sorted by rating:

![Search and filters](docs/screenshots/search.png)

### Movie details

Open any movie to see its cast, TMDB rating (yellow) and MovieShare community rating (red), and add it to your favorites or watched list.

![Movie details](docs/screenshots/movie-details.png)

### Reviews

Scroll down in the same popup to leave a rating and read other users' reviews.

![Reviews](docs/screenshots/reviews.png)

### Update your profile

Open **Profile Settings** (click your name at the bottom of the sidebar) to change:

- your **profile picture** (**Change photo**) and **background picture** (**Change background**)
- your **first name**, **last name** and **bio**
- your favorite **genres**, **actors**, **directors** and **movies**
- your **password** (not shown for Google-only accounts) and **2FA**

Each field has its own **Save** / **Edit** button, and a notification confirms the change. Everything you set here appears on your public profile.

![Edit profile](docs/screenshots/settings-edit-profile.png)
*The bio was just changed and saved: the green notification confirms "Profile updated successfully!".*

### Find users and add friends

Go to **Search Profile** in the sidebar, type a name or username, and sort the results by username, first name or last name (ascending or descending). Click **view profile** to open a user's profile.

![Search users](docs/screenshots/search-users.png)
*Searching for "sara" finds the user `sara_films`.*

On their profile, click the green **Add Friend** button under their bio.

![Add friend](docs/screenshots/public-profile.png)
*`sara_films`'s profile seen by another user, before adding her: the green **Add Friend** button.*

![Friend added](docs/screenshots/add-friend.png)
*After clicking: the notification says "Friend added successfully!" and the button becomes a red **Remove Friend**. She now appears in your chat friend list and you can message her.*

### Your profile and how others see it

Your profile page shows your pictures, name, bio, favorite genres / directors / actors / movies, and your statistics.

![Your profile](docs/screenshots/profile.png)
*`sara_films` viewing **her own** profile: no friend button, since it is her page. She changes it from Profile Settings.*

Other users see exactly the same information, read-only, with one difference: an **Add Friend / Remove Friend** button under the bio. Compare with the screenshot above in [Find users and add friends](#find-users-and-add-friends), which shows the same profile **seen by another user**.

### Profile analytics

Every profile has a statistics dashboard, built automatically from the user's watched movies and reviews. It is visible to the owner and to every visitor.

- **Movies Watched** and **Average Rating**: top right of the profile
- **Top Genres**, **Favorite Directors**, **Favorite Actors**, **Top Movies**: the user's favorites (click **view all** to see the full list)
- **Rating Distribution**: what percentage of the user's reviews gave 5, 4, 3, 2 or 1 stars
- **Top Rated Movies**: the movies the user rated highest
- **Recent Activity**: the user's latest reviews, with their stars and date

![Profile analytics](docs/screenshots/profile-stats.png)
*The lower part of `sara_films`'s profile: 57% of her reviews are 5 stars and 43% are 4 stars, followed by her top-rated movies and her recent activity.*

### Live chat

Messages arrive instantly; the header shows whether your friend is online.

![Chat](docs/screenshots/chat.png)

### AI Discovery

The answer is streamed word by word as Gemini generates it.

![AI Discovery](docs/screenshots/ai-discovery.png)

---

## Architecture

```mermaid
flowchart LR
    B([Browser]) -- "HTTPS :4443" --> N[nginx<br/>reverse proxy + static React build]

    N -- "/api/auth/*" --> A[auth<br/>Node.js · Express]
    N -- "/api/profile/*" --> P[profile<br/>Java · Spring Boot]
    N -- "/api/tmdb/*" --> H[home<br/>Node.js · Express]
    N -- "/api/reviews/*" --> R[reviews<br/>Bun · Fastify]
    N -- "/api/chat/* + /api/ws" --> C[chat<br/>Python · FastAPI]
    N -- "/api/ai/*" --> I[AI<br/>Bun]

    A --> ADB[(auth DB)]
    P --> PDB[(profile DB)]
    R --> RDB[(reviews DB)]
    C --> CDB[(chat DB)]
    I --> IDB[(AI DB)]

    A -. "create profile at sign-up" .-> P
    C -. "check user exists" .-> P
    H --> TMDB{{TMDB API}}
    P --> TMDB
    I --> G{{Google Gemini}}
    A --> GO{{Google OAuth · Gmail SMTP}}
```

### How a request flows

1. The browser only ever talks to **nginx** on `https://localhost:4443`. nginx serves the built React files for every page, and forwards anything under `/api/...` to the matching service on the internal Docker network. No service is exposed directly.
2. When a user logs in, the **auth** service sets two `httpOnly` cookies: a short-lived **access token** (`auth_token`, 15 min) and a **refresh token** (7 days).
3. Every other service reads the same `auth_token` cookie and **verifies the JWT signature itself** with the shared secret. No service calls auth on each request, so the services stay independent.
4. When the access token expires, the frontend calls `/api/auth/session/refresh`. The old refresh token is revoked and a new pair is issued (single-use rotation). Refresh tokens are stored hashed (SHA-256) and deleted on logout or password change.
5. Each service that stores data owns **its own PostgreSQL database**. Services never read each other's tables: they identify the user by the `username` in the JWT.

### Services

| Service | Stack | Path | What it does |
|---|---|---|---|
| **auth** | Node.js + Express, `pg`, `bcrypt`, `jsonwebtoken`, `nodemailer` | `/api/auth` | Sign-up / login, JWT access + refresh tokens, Google OAuth, email 2FA, password reset. Creates the user's profile at sign-up through an internal call to profile. |
| **profile** | Java + Spring Boot, Spring Security, Spring Data JPA, `jjwt` | `/api/profile` | Profile data, pictures, favorites, watched movies, statistics, user search. A custom JWT filter checks the cookie on each request (stateless). |
| **home** | Node.js + Express | `/api/tmdb` | Proxy to TMDB that keeps the API key on the server. Combines search with genre / year / rating filters and sorting, and caps pagination. No database. |
| **reviews** | Bun + Fastify, `pg`, `jose` | `/api/reviews` | 1–5 star ratings and reviews per movie, average rating per movie. |
| **chat** | Python + FastAPI, SQLAlchemy (async), `PyJWT` | `/api/chat`, `/api/ws` | Friends list, online / offline status, private real-time messages over WebSocket, paginated history. |
| **AI** | Bun (`Bun.serve`), `@google/genai`, `pg`, `jose` | `/api/ai` | Movie assistant on Gemini. Streams the answer in chunks, stores the conversation per user, and rate-limits requests. |
| **nginx** | nginx | `/` | HTTPS termination (self-signed certificate), reverse proxy, serves the frontend build. |

**Frontend**: React 19 + TypeScript, Vite, React Router, Tailwind CSS. Built inside Docker and copied into the nginx image.

### Real-time chat

The frontend opens one WebSocket to `/api/ws` after login. The chat service checks the JWT cookie on connect, sends the list of online friends, and broadcasts online / offline events to friends. A message is only delivered if the two users are friends; it is saved to the chat database and pushed to every open tab of the receiver. Older messages are loaded with cursor pagination when you scroll up.

### AI streaming

The AI service calls Gemini with `generateContentStream` and writes each chunk to the HTTP response as soon as it arrives. nginx has buffering turned off for `/api/ai/`, and the frontend reads the body with `response.body.getReader()`, so the answer appears while it is being generated.

### Project structure

```
MovieShare/
├── frontend/            React app (features: auth, Home, Reviews, chat, profile, IA)
├── backend/
│   ├── auth/            Express auth service
│   ├── profile/         Spring Boot profile service
│   ├── home/            Express TMDB proxy
│   ├── Reviews/         Fastify reviews service
│   ├── reviewsDatabase/ reviews DB image + schema
│   ├── chat/            FastAPI chat service
│   ├── api_ai/          Bun AI service
│   └── api_ai_db/       AI DB image + schema
├── nginx/               nginx config + Dockerfile (also builds the frontend)
├── docker-compose.yml
├── Makefile
└── .env.example
```

---

## Running the project

### Prerequisites

- **Docker** and **Docker Compose v2** (tested with Docker 27.3.1, Compose v2.31.0)
- **GNU Make**
- Port **4443** free on your machine

You don't need Node.js, Java, Python or Bun installed: every service and the frontend are built inside Docker.

You also need these external credentials:

- a [Google OAuth client](https://console.cloud.google.com/apis/credentials) (for "Continue with Google")
- a Gmail [App Password](https://myaccount.google.com/apppasswords) (to send 2FA and password-reset codes)
- a [TMDB API key and read access token](https://www.themoviedb.org/settings/api)
- a [Gemini API key](https://aistudio.google.com/apikey)

### 1. Configure the environment

All secrets live in a `.env` file at the root of the repository. It is ignored by Git; only `.env.example` is committed.

```bash
cp .env.example .env
```

Then fill in every variable:

| Variable(s) | Used by | What to put |
|---|---|---|
| `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET` | auth (and every service that checks the JWT) | Two long random strings used to sign access and refresh tokens |
| `ACCESS_SECRET_OTP` | auth | Random secret used to sign the 2FA / password-reset cookies |
| `ACCESS_SECERT_HASH` | auth | Random secret used to hash the 6-digit codes (HMAC-SHA256) |
| `PASS_PEPPER` | auth | Random secret added to passwords before hashing |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | auth | From your Google OAuth client |
| `GOOGLE_REDIRECT_URI` | auth | `https://localhost:4443/api/auth/google/callback` (also add it to the "Authorized redirect URIs" of your Google OAuth client) |
| `GMAIL_USER`, `GMAIL_APP_PASSWORD` | auth | Gmail address and its App Password |
| `POSTGRES_USER_auth`, `POSTGRES_PASSWORD_auth`, `POSTGRES_DB_auth` | auth DB | Credentials and name of the auth database |
| `PROFILE_SERVICE_URL` | auth | `http://backend-profile:8080/api/profile/register` |
| `INTERNAL_API_KEY` | auth & profile | Shared secret sent by auth when it creates a profile at sign-up |
| `PROFILE_DB_USERNAME`, `PROFILE_DB_PASSWORD` | profile DB | Credentials of the profile database |
| `TMDB_TOKEN` | profile | TMDB read access token |
| `TMDB_API_KEY` | home | TMDB API key (stays on the server) |
| `CHAT_DB_USER`, `CHAT_DB_PASSWORD`, `CHAT_DB_NAME` | chat DB | Credentials and name of the chat database |
| `REVIEWS_DB_NAME`, `REVIEWS_DB_USER`, `REVIEWS_DB_PASSWORD`, `REVIEWS_DB_HOST` | reviews DB | Connection settings of the reviews database |
| `AI_DB_NAME`, `AI_DB_USER`, `AI_DB_PASSWORD`, `AI_DB_HOST` | AI DB | Connection settings of the AI database |
| `API_KEYS_IA` | AI | Your Gemini API key |

### 2. Build and start

```bash
make up
```

The first build takes a few minutes (Maven, npm, pip and Bun dependencies are downloaded inside the images). When the logs settle, open **https://localhost:4443**. The certificate is self-signed, so the browser warns you the first time: click *Advanced → Proceed to localhost*.

### 3. Try it

1. Click **Sign up** and create an account (or use **Continue with Google**).
2. On **Home**, search or filter movies, open one, mark it as watched / favorite and leave a review.
3. Open your profile (avatar at the bottom left) and add a picture, a bio and your favorite genres, actors and directors in the settings.
4. Open a second browser (or a private window), create another account, find the first user in **Search Profile** and add them as a friend.
5. Go to **Chat** in both windows and send messages: they appear instantly, along with the online status.
6. Open **AI Discovery** and ask for a recommendation.
7. Optional: turn on **2FA** in the settings, log out and log in again to receive a code by email.

### Make commands

| Command | What it does |
|---|---|
| `make up` | Build and start all containers (foreground, with logs) |
| `make stop` / `make start` | Stop / restart the containers without losing data |
| `make down` | Stop everything and delete the volumes (**data is lost**) |
| `make fclean` | Remove containers, volumes and images |

Tested on Chrome, Firefox and Brave.

---

## Database schema

Each service owns its database. The link between databases is logical: the `username` (or user id) stored in the JWT.

### auth

| Table | Column | Type | Constraints |
|---|---|---|---|
| `users` | `id` | SERIAL | PRIMARY KEY |
| | `email` | TEXT | UNIQUE, NOT NULL |
| | `password` | TEXT | bcrypt + pepper; NULL for Google-only accounts |
| | `google_id` | TEXT | UNIQUE |
| | `first_name`, `last_name` | TEXT | |
| | `username` | TEXT | UNIQUE |
| | `twofa_enabled` | BOOLEAN | NOT NULL, default `false` |
| `refresh_tokens` | `id` | SERIAL | PRIMARY KEY |
| | `user_id` | INTEGER | FK → `users.id`, ON DELETE CASCADE |
| | `token_hash` | TEXT | UNIQUE, NOT NULL (SHA-256 only) |
| | `created_at` | TIMESTAMPTZ | default `NOW()`; rows older than 7 days are deleted |

2FA and password-reset codes are **not stored** in the database: a random 6-digit code is emailed, and its HMAC-SHA256 hash is kept in a signed `httpOnly` cookie that expires after 3 minutes.

### profile (generated by JPA)

| Table | Column | Type | Constraints |
|---|---|---|---|
| `user_profiles` | `id` | BIGINT (identity) | PRIMARY KEY |
| | `username` | VARCHAR(255) | UNIQUE, NOT NULL |
| | `first_name`, `last_name`, `bio` | VARCHAR(255) | |
| | `profile_picture_url`, `background_picture_url` | VARCHAR(255) | |
| | `created_at` | TIMESTAMP | NOT NULL, never updated |
| `favorite_genres` | `user_profile_id`, `favorite_genres` | BIGINT, VARCHAR | FK → `user_profiles.id` |
| `favorite_actors` | `user_profile_id`, `favorite_actors` | BIGINT, BIGINT | FK; TMDB person id |
| `favorite_directors` | `user_profile_id`, `favorite_directors` | BIGINT, BIGINT | FK; TMDB person id |
| `favorite_movies` | `user_profile_id`, `favorite_movies` | BIGINT, BIGINT | FK; TMDB movie id |
| `watched_movies` | `user_profile_id`, `watched_movies` | BIGINT, BIGINT | FK; TMDB movie id |

### chat

| Table | Column | Type | Constraints |
|---|---|---|---|
| `messages` | `id` | SERIAL | PRIMARY KEY |
| | `sender_id`, `receiver_id` | VARCHAR | NOT NULL (usernames) |
| | `content` | VARCHAR | NOT NULL |
| | `timestamp` | TIMESTAMPTZ | default `now()` |
| `friends` | `id` | SERIAL | PRIMARY KEY |
| | `username`, `friend_username` | VARCHAR | NOT NULL, UNIQUE together |

Index `ix_messages_conversation` on `(sender_id, receiver_id, id)` for conversation pagination.

### reviews

| Table | Column | Type | Constraints |
|---|---|---|---|
| `reviews` | `id` | SERIAL | PRIMARY KEY |
| | `username` | VARCHAR(155) | NOT NULL |
| | `movie_id` | INTEGER | TMDB movie id, NOT NULL |
| | `review_text` | TEXT | |
| | `rating` | INTEGER | 1 to 5 |
| | `created_at` | TIMESTAMPTZ | default `NOW()` |

### AI

| Table | Column | Type | Constraints |
|---|---|---|---|
| `messages` | `id` | SERIAL | PRIMARY KEY |
| | `user_id` | INT | |
| | `role` | VARCHAR(10) | `user` or `assistant` |
| | `message` | TEXT | |
| | `created_at` | TIMESTAMPTZ | default `NOW()` |

---

## Resources

- [React](https://react.dev/) · [Vite](https://vite.dev/) · [Tailwind CSS](https://tailwindcss.com/docs)
- [Express](https://expressjs.com/) · [Fastify](https://fastify.dev/) · [FastAPI](https://fastapi.tiangolo.com/) · [Spring Boot](https://spring.io/projects/spring-boot) · [Spring Security](https://docs.spring.io/spring-security/reference/) · [Bun](https://bun.sh/docs)
- [PostgreSQL](https://www.postgresql.org/docs/) · [SQLAlchemy](https://docs.sqlalchemy.org/) · [Spring Data JPA](https://spring.io/projects/spring-data-jpa) · [Docker Compose](https://docs.docker.com/compose/) · [nginx](https://nginx.org/en/docs/)
- [JWT introduction](https://jwt.io/introduction) · [Google OAuth 2.0](https://developers.google.com/identity/protocols/oauth2) · [MDN WebSockets](https://developer.mozilla.org/en-US/docs/Web/API/WebSockets_API)
- [TMDB API](https://developer.themoviedb.org/docs) · [Gemini API](https://ai.google.dev/gemini-api/docs)

## Credits

This product uses the TMDB API but is not endorsed or certified by TMDB. Movie data and images come from [The Movie Database (TMDB)](https://www.themoviedb.org/).
