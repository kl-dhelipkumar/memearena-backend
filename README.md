# MemeArena - Ultimate Multiplayer Meme Battle 🎮🎭

Welcome to **MemeArena**, a real-time multiplayer web application where players compete in high-stakes meme caption battles! Players join rooms, get prompts, and write their best/funniest captions onto different meme layouts. The application features a premium dark-themed glassmorphic design, instant real-time updates via WebSockets, and secure JSON Web Token (JWT) authentication.

---

## 🚀 Tech Stack

MemeArena is built using a modern and lightweight tech stack across the backend and frontend:

### Backend Architecture
- **Framework**: Spring Boot `4.0.6` (running on **Java 21**)
- **Security & Auth**: Spring Security + JSON Web Tokens (**JJWT** `0.12.6`)
- **Database Access**: Spring Data JPA + Hibernate ORM
- **Database**: MySQL (using `mysql-connector-j`)
- **Real-Time Communication**: Spring WebSocket Message Broker (STOMP Protocol)
- **Utilities**: Project Lombok (boilerplate reduction)

### Frontend Architecture
- **Core Library**: **React 18** (loaded via UMD CDNs)
- **Transpiler**: Babel Standalone (for dynamic in-browser JSX transpilation)
- **Styling**: Vanilla CSS with custom glassmorphism, glowing micro-animations, custom scrollbars, and Outfit & Plus Jakarta Sans typography.
- **WebSocket Client**: SockJS-client + Stomp.js for real-time bi-directional messaging.

---

## ✨ Features

1. **Secure JWT Authentication**:
   - User Registration with form validation (email format, password strength).
   - User Login with token generation and local storage persistence.
   - Protected API routes verified by `OncePerRequestFilter` JWT filtering.
2. **Interactive Match Rooms**:
   - **Room Creation**: Generate a unique 6-character room code. The creator becomes the room owner.
   - **Room Joining**: Enter any valid 6-character room code to join instantly.
   - **Real-Time Lobby Chat**: Global chat using WebSocket message brokers (`/topic/chat`).
   - **Lobby Notifications**: Real-time broadcast alerts when players join the room.
3. **Meme Layout Modes**:
   - **Single Line**: One main center caption.
   - **Top/Bottom**: Standard meme format with header and footer captions.
   - **Multi-Line**: Three-line layout for storytelling memes.
4. **Game Play & Real-Time Canvas**:
   - **Live Preview Canvas**: A simulated meme card showing the caption text rendered in the classic all-caps **Impact** font with black text-shadow outlines, binding to input fields in real-time.
   - **Custom Prompts**: Owners start the game, generating a match prompt.
   - **Caption Submissions**: Players submit captions which are processed on the backend.

---

## 📂 Project Structure

The project conforms to standard Maven and Spring Boot layout:

```text
memeareana-backend/
│
├── .mvn/                             # Maven wrapper files
├── src/
│   ├── main/
│   │   ├── java/org/memearena/backend/
│   │   │   ├── config/               # Global configuration (WebSocketConfig, GlobalExceptionHandler)
│   │   │   ├── controller/           # REST & Message Controllers (UserController, RoomController, ChatController)
│   │   │   ├── dto/                  # Data Transfer Objects (ChatMessageDTO, UserResponseDTO, LoginRequestDTO)
│   │   │   ├── entity/               # JPA Database Entities (User, Room, RoomPlayer, Submission)
│   │   │   ├── enums/                # Enumerations (Role, MemeType)
│   │   │   ├── respository/          # JPA Repositories (UserRespository, RoomRepository, etc.)
│   │   │   ├── security/             # Spring Security configs and JWT filtering (JwtUtil, SecurityConfig)
│   │   │   ├── service/              # Business logic services (UserService, RoomService)
│   │   │   └── MemeareanaBackendApplication.java  # App Entry point
│   │   │
│   │   └── resources/
│   │       ├── static/               # Client-side static code
│   │       │   ├── app.js            # Main React 18 frontend logic
│   │       │   ├── index.html        # HTML shell mounting UMD React script
│   │       │   └── style.css         # Custom CSS styling (Colors, Glassmorphism, Animations)
│   │       └── application.properties # Database & app parameters
│   └── test/                         # Unit & integration tests
├── pom.xml                           # Maven dependencies and build plugins
└── README.md                         # Project documentation
```

---

## 📡 API Reference

### 👤 User Endpoints (`/users`)
- `POST /users/register` - Registers a new user. Default role: `USER`. *(Permit All)*
- `POST /users/login` - Authenticates user credentials and returns a Bearer JWT Token. *(Permit All)*
- `GET /users/profile` - Fetches authenticated user's email profile. *(Authenticated)*
- `GET /users` - Fetches all registered users. *(Authenticated)*
- `GET /users/{id}` - Fetches user details by ID. *(Authenticated)*
- `DELETE /users/{id}` - Deletes a user by ID. *(Authenticated)*

### 🎮 Room & Game Endpoints (`/rooms`)
- `POST /rooms/create` - Creates a new room. Returns the Room entity. *(Authenticated)*
- `POST /rooms/join/{roomCode}` - Adds current user to the room. Sends websocket join broadcast. *(Authenticated)*
- `GET /rooms/{roomCode}/players` - Retrieves list of player emails in the room. *(Permit All)*
- `POST /rooms/{roomCode}/start` - Starts the match, selects a layout, and sets prompt. (Owner-only). *(Authenticated)*
- `POST /rooms/{roomCode}/submit` - Submits a meme caption entry. *(Authenticated)*

### 🔌 WebSocket Mappings
- **Endpoint**: `/ws` (supports fallback SockJS)
- **Application Prefix**: `/app`
- **Lobby Broadcast**:
  - Send message to: `/app/chat`
  - Subscribe to: `/topic/chat` (Receives `ChatMessageDTO` elements)
- **Room Updates**:
  - Subscribe to: `/topic/room/{roomCode}` (Receives game state notifications like "Game Started" and player join logs)

---

## 🛠️ Installation & Setup

### Prerequisites
- **Java JDK 21**
- **Maven 3.x**
- **MySQL Server** (running locally or remotely)

### Step 1: Database Setup
Create a MySQL database named `memearena`:
```sql
CREATE DATABASE memearena;
```

Update your database credentials in `src/main/resources/application.properties`:
```properties
spring.datasource.url=jdbc:mysql://localhost:3306/memearena
spring.datasource.username=YOUR_MYSQL_USERNAME
spring.datasource.password=YOUR_MYSQL_PASSWORD
```

### Step 2: Running the Server
Execute the Maven Spring Boot plugin command in the root folder:
```bash
# Using Maven Wrapper (Windows)
.\mvnw.cmd spring-boot:run

# Using Maven Wrapper (macOS/Linux)
./mvnw spring-boot:run
```

Once running, the server starts up at: **`http://localhost:8080`**.

### Step 3: Accessing the App
Open your web browser and visit **`http://localhost:8080/index.html`** or **`http://localhost:8080/`**. 

Register an account, sign in, join the lobby, and start creating!
