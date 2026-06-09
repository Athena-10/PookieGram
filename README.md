# 🌸 PookieGram

> A full-stack social media web app — Instagram-style with a pookie twist.  
> Built for **CSE 472 – Web and Internet Programming** Individual Project.

---

## 🔗 Links *(update after deployment)*

| | |
|---|---|
| **GitHub Repo** | `https://github.com/YOUR_USERNAME/pookiegram` |
| **Live Site** | `https://your-pookiegram.netlify.app` |
| **API Base URL** | `https://your-backend.render.com/api` |

---

## ✨ Features

| Feature | Details |
|---|---|
| **Authentication** | Register · Login · Logout with JWT (24h expiry) |
| **Posts CRUD** | Create · Read · Update · Delete posts (image + caption + tags) |
| **WOW Reaction** | Toggle ✨WOW reaction with particle explosion animation |
| **Comments** | Add / delete comments on any post |
| **Follow System** | Follow / unfollow users; personalised feed |
| **Search & Filter** | Search posts by caption/hashtag and users by name/username |
| **Explore Page** | Trending posts grid; filter by posts or people |
| **Profile Page** | Avatar, bio edit, stats (posts/followers/following), post grid |
| **Responsive** | Works on desktop and mobile |

---

## 🏗 Architecture

```
Browser (React SPA)
       │  HTTP/REST  (JWT in Authorization header)
       ▼
Spring Boot REST API  ─── Spring Security + JWT Filter
       │
       ▼
  MySQL Database
```

**Frontend:** React 18 + React Router 6 + Axios  
**Backend:** Spring Boot 3.2 + Spring Security + Spring Data JPA  
**Database:** MySQL 8  
**Auth:** JWT (JJWT 0.12) — bcrypt password hashing (strength 12)

---

## 📁 Project Structure

```
pookiegram/
├── frontend/                   ← React app
│   ├── public/index.html
│   └── src/
│       ├── App.jsx             ← Router + AuthContext
│       ├── index.css           ← Global pookie theme
│       ├── pages/
│       │   ├── AuthPage.jsx    ← Login / Register
│       │   ├── HomePage.jsx    ← Feed + Stories
│       │   ├── ProfilePage.jsx ← Profile + CRUD controls
│       │   └── ExplorePage.jsx ← Search + Trending
│       ├── components/
│       │   ├── Navbar.jsx
│       │   ├── PostCard.jsx    ← WOW button with particles
│       │   └── CreatePostModal.jsx
│       └── services/api.js     ← All Axios API calls
│
├── backend/                    ← Spring Boot app
│   ├── pom.xml
│   └── src/main/java/com/pookiegram/
│       ├── PookieGramApplication.java
│       ├── config/
│       │   ├── SecurityConfig.java
│       │   └── GlobalExceptionHandler.java
│       ├── filter/JwtAuthFilter.java
│       ├── model/              ← User, Post, Reaction, Follow, Comment
│       ├── dto/                ← Request / Response DTOs
│       ├── repository/         ← Spring Data JPA interfaces
│       ├── service/            ← Business logic
│       └── controller/         ← REST endpoints
│
└── schema.sql                  ← MySQL DDL + seed data
```

---

## 🗄 Database Schema (ER Summary)

```
users ──< posts ──< reactions (type = 'WOW')
       \          \< comments
        ──< follows >── (self-referential)
```

| Table | Key Columns |
|---|---|
| `users` | id, username (UNIQUE), email (UNIQUE), password (BCrypt), full_name, bio, avatar_url |
| `posts` | id, user_id (FK), image_url, caption, created_at, updated_at |
| `post_tags` | post_id (FK), tag |
| `reactions` | id, post_id (FK), user_id (FK), type='WOW' — UNIQUE(post_id, user_id, type) |
| `follows` | id, follower_id (FK), following_id (FK) — UNIQUE(follower_id, following_id) |
| `comments` | id, post_id (FK), user_id (FK), text, created_at |

---

## 🔌 API Endpoints

### Auth
| Method | URL | Body | Auth |
|---|---|---|---|
| POST | `/api/auth/register` | `{username, email, fullName, password}` | ❌ |
| POST | `/api/auth/login` | `{username, password}` | ❌ |

### Posts
| Method | URL | Auth |
|---|---|---|
| GET | `/api/posts/feed?page=0&size=10` | ✅ |
| GET | `/api/posts?page=0&size=12` | Optional |
| GET | `/api/posts/{id}` | Optional |
| GET | `/api/posts/user/{username}` | Optional |
| GET | `/api/posts/search?q=...` | Optional |
| POST | `/api/posts` | ✅ |
| PUT | `/api/posts/{id}` | ✅ (owner) |
| DELETE | `/api/posts/{id}` | ✅ (owner) |
| POST | `/api/posts/{id}/wow` | ✅ |
| GET | `/api/posts/{id}/comments` | ❌ |
| POST | `/api/posts/{id}/comments` | ✅ |
| DELETE | `/api/posts/{postId}/comments/{commentId}` | ✅ (owner) |

### Users
| Method | URL | Auth |
|---|---|---|
| GET | `/api/users/{username}` | Optional |
| PUT | `/api/users/me` | ✅ |
| GET | `/api/users/search?q=...` | Optional |
| GET | `/api/users/suggested` | ✅ |
| POST | `/api/users/{username}/follow` | ✅ |
| DELETE | `/api/users/{username}/follow` | ✅ |

---

## 🚀 Setup & Running Locally

### Prerequisites
- Node.js 18+ and npm
- Java 17+ and Maven
- MySQL 8

### 1. Database
```bash
mysql -u root -p < schema.sql
```
This creates the `pookiegram` database and all tables.

### 2. Backend
```bash
cd backend

# Edit src/main/resources/application.properties
# Set spring.datasource.password=YOUR_MYSQL_PASSWORD
# Optionally change app.jwt.secret to a fresh Base64-encoded 32-byte key

mvn spring-boot:run
# API running at http://localhost:8080
```

### 3. Frontend
```bash
cd frontend
npm install
npm start
# App running at http://localhost:3000
```

---

## 🔒 Security Notes

- Passwords hashed with **BCrypt (strength 12)**
- **JWT authentication** — tokens sent in `Authorization: Bearer <token>` header
- **CORS** restricted to known frontend origins
- **SQL Injection prevention** via JPA/Hibernate parameterised queries (no raw SQL in app code)
- **Input validation** with Jakarta Bean Validation (`@NotBlank`, `@Size`, `@Email`, `@Pattern`)
- **Access control**: post/comment delete/edit requires ownership check in service layer
- **Stateless** — no server-side sessions

---

## 🧪 Test Cases

| # | Test | Input | Expected |
|---|---|---|---|
| 1 | Register with valid data | Valid username/email/password | 201 + JWT token |
| 2 | Login with wrong password | Correct username, wrong password | 401 Unauthorized |
| 3 | Create post without auth | No token | 403 Forbidden |
| 4 | Delete another user's post | Other user's post ID | 403 Forbidden |
| 5 | Register with duplicate username | Existing username | 400 "Username already taken" |
| 6 | Search posts by hashtag | `?q=pookie` | Matching posts array |
| 7 | Toggle WOW twice | Same post ID twice | First: wowed=true, Second: wowed=false |
| 8 | Validate short password | Password < 8 chars | 400 Validation error |

---

## 📦 Deployment

**Frontend → Netlify**
```bash
cd frontend
npm run build
# Drag-and-drop the `build/` folder to Netlify, or use Netlify CLI
```

**Backend → Render**
1. Push code to GitHub
2. Create a new Web Service on Render, select your repo
3. Build command: `cd backend && mvn clean package -DskipTests`
4. Start command: `java -jar backend/target/pookiegram-backend-1.0.0.jar`
5. Add environment variables in Render dashboard (DB URL, JWT secret, etc.)

**Database → Clever Cloud or PlanetScale (free MySQL)**

---

## 📚 References

*(Harvard style — fill in with your actual sources)*

- Spring Boot Documentation (2024) *Spring Framework Reference*. Available at: https://spring.io/projects/spring-boot
- React Documentation (2024) *React – The Library for Web and Native User Interfaces*. Available at: https://react.dev
- OWASP (2024) *SQL Injection Prevention Cheat Sheet*. Available at: https://cheatsheetseries.owasp.org
- Baeldung (2024) *Spring Security with JWT*. Available at: https://www.baeldung.com/spring-security-oauth-jwt
- MySQL Documentation (2024) *MySQL 8.0 Reference Manual*. Available at: https://dev.mysql.com/doc/refman/8.0/en/
