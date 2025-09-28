# VidyaVichara

VidyaVichara is a real-time classroom Q&A sticky board that enables students to post questions during lectures, with instructors managing panel updates instantly. Built using the MERN stack and socket.io, it provides an interactive, persistent, and secure platform for collaborative learning[web:7][file:1].

---

## Features

- **Post Questions in Real-Time:** Students submit questions during lectures through a dynamic React interface; questions appear instantly as sticky notes using socket.io[file:1].
- **Panel Management:** Instructors can mark questions as answered/important, filter by status, or clear the board—with changes reflected live.
- **Access Code Class Join:** Each class has an access code system (similar to Google Classroom), allowing students to securely join and participate.
- **Persistent Storage:** All questions, with author, status, and timestamps, are saved in MongoDB for session continuity and later analytics.

---

## Tech Stack

| Technology  | Purpose                |
| ----------- | ---------------------- |
| MongoDB     | Store questions & data |
| Express.js  | Backend API            |
| React.js    | Interactive frontend   |
| Node.js     | Server-side logic      |
| Socket.io   | Real-time updates      |

---

## Setup Instructions

1. **Clone Repository**
    - `git clone <repo-url>`
2. **Install Dependencies**
    - Backend: `cd server && npm install`
    - Frontend: `cd client && npm install`
3. **Run Development Servers**
    - Backend: `npm run dev` 
    - Frontend: `npm run dev` 
4. **Configure MongoDB**
    - Set up MongoDB (local/cloud) and update config in server `.env` file.
5. **Socket.io Integration**
    - Starts with server boot—updates board panels in real time as data changes.

---

## Joining a Class

- Obtain the class **access code** from your instructor.
- Submit the code on the login/join page to enter your class session.
- Questions and updates will sync in real time via socket.io.

---

## Example Usage

During a lecture, students post questions on concepts such as "What’s the difference between horizontal and vertical scaling?" or "How does CAP theorem apply to microservices?". The board updates live for all users. Instructors manage the flow, then use MongoDB-archived questions to prepare future clarifications[file:1].

---

## Design Decisions

- **Sticky Notes Interface:** Ensures engagement and visibility.
- **Socket.io:** Facilitates scalable real-time communication.
- **Access Code Security:** Limits participation to authorized users, just like Google Classroom.
- **Persistent Q&A Storage:** Analytics enabled for teaching improvement.

---
## Design Decisions

- **Access Code Security:** Each session (class) uses a unique access code. This restricts entry and isolates Q&A data for privacy, paralleling Google Classroom's join process[file:1].
- **Sticky Notes Q&A Model:** Makes first-time student questions visible and easy for instructors to moderate. Colorful visual layout enhances engagement.
- **Real-Time Sync:** Socket.io provides instant updates—every question and status change is reflected for all connected users.
- **Persistent Data:** MongoDB ensures all Q&A and session details are saved, available for review and analytics after session ends.
- **Scalable Architecture:** Modular codebase allows independent scaling for database, backend, and frontend.

---
# MERN Stack Implementation Details

---

## Key Components

- **MongoDB:** Stores all questions, answers, class codes, author info, and timestamps. Schema is dynamic for flexible panel data.
- **Express.js + Node.js:** REST APIs for CRUD operations, session validation, and socket.io server for real-time messaging.
- **React.js:** Renders the Q&A sticky note panel, handles question posting, status filtering, and displays updates instantly.
- **Socket.io:** Enables live data sync so any change (new question, status update) is broadcast instantly to all users.

---

## Setup Steps

1. **Clone Repository**
    ```
    git clone <your-repo-url>
    ```
2. **Install Packages**
    ```
    # Backend
    cd server
    npm install

    # Frontend
    cd ../client
    npm install
    ```
3. **Configure .env**
    - Set MongoDB connection string and port in `server/.env`
    ```
    MONGO_URI=<your_mongodb_url>
    PORT=5000
    ```
4. **Run Servers**
    ```
    # Backend
    npm run dev

    # Frontend
    npm start
    ```
5. **Test Real-Time Panel**
    - Open multiple browsers, join with class code, post questions. Verify real-time sync of updates.

---

## Design Decisions

- Sticky note interface: Maximizes engagement and visibility of real-time Q&A.
- Access code joining: Makes each panel secure and session-specific, much like Google Classroom.
- Socket.io for updates: Ensures every panel user sees question and status changes instantly.
- Data persistence: MongoDB keeps all Q&A and class session data for analytics and review.

---
## GitHub Repository

Source code, implementation files, and updates are available at:

[GitHub Repository Link](https://github.com/Sankalp0109/VidhyaVichar)



