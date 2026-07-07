# AI-Based Early Warning System for Account Takeover (ATO)

## Overview

The **AI-Based Early Warning System for Account Takeover (ATO)** is a Software Engineering project designed to detect suspicious account activities and provide early warnings against potential account compromise.

The system analyzes user activities, login behavior, and device information to identify unusual patterns and generate risk assessments. The project demonstrates full-stack application development, user interface design, backend integration, authentication, and database management.

---

# Features

- User registration and login system
- Secure authentication workflow
- Interactive user interface
- User activity monitoring
- Device and browser information tracking
- Suspicious login detection
- Risk-based account analysis
- Real-time security warnings
- Database integration
- API-based communication between frontend and backend

---

# System Architecture

```
                    User
                     |
                     v
              Frontend Interface
                     |
                     v
              Backend API Server
                     |
        --------------------------------
        |              |               |
        v              v               v
 Authentication   Risk Analysis    User Activity
 Module            Module          Tracking
        |              |               |
        --------------------------------
                     |
                     v
              SQLite Database
                     |
                     v
            Risk Evaluation System
```

---

# Technology Stack

## Frontend

- HTML
- CSS
- JavaScript

## Backend

- Node.js
- Express.js

## Database

- SQLite

## Security & Utilities

- bcrypt.js
- CORS
- User-Agent Parser
- Axios

## Development Tools

- Git
- GitHub
- npm
- Ngrok

---

# Application Workflow

1. User accesses the application through the frontend interface.
2. User registers or logs into the system.
3. Frontend communicates with backend APIs for authentication and data processing.
4. User activity and device information are collected.
5. The system evaluates activity patterns and calculates risk levels.
6. Security warnings are generated for suspicious behavior.

---

# Installation & Setup Guide

## Prerequisites

Install:

- Node.js
- Ngrok

Create a free Ngrok account and generate an authentication token.

---

# 1. Clone Repository

```bash
git clone https://github.com/YOUR_USERNAME/ai-based-ato.git

cd ai-based-ato
```

---

# 2. Install Dependencies

Run:

```bash
npm install
```

This installs required packages:

- express
- sqlite3
- bcryptjs
- cors
- axios
- ua-parser-js

---

# 3. Configure Ngrok

Connect Ngrok with your account:

```bash
ngrok config add-authtoken YOUR_AUTH_TOKEN
```

---

# 4. Launch Application

## Start Backend Server

Run:

```bash
npm start
```

The backend server runs on:

```
Port 3000
```

The application automatically creates:

```
database.sqlite
```

---

## Start Ngrok Tunnel

Open another terminal:

```bash
npx ngrok http 3000
```

or:

```bash
ngrok.exe http 3000
```

---

# 5. Access Application

Ngrok generates a forwarding URL:

Example:

```
https://xyz.ngrok-free.app
```

Open this URL in your browser.

Do not use:

```
localhost:3000
```

---

# Testing the System

1. Register a new user account.
2. Login using valid credentials.
3. Perform multiple login attempts.
4. Test different devices or browsers.
5. Observe risk evaluation and security warnings.

---

# Software Engineering Concepts Implemented

- Frontend development and user interface design
- Client-server architecture
- REST API integration
- Authentication workflow
- Database connectivity
- Modular application structure
- Version control using Git/GitHub
- Application testing and debugging

---

# My Contribution

- Developed and improved frontend components and user interface.
- Integrated frontend screens with backend APIs.
- Tested application workflows and user interactions.
- Assisted in debugging and improving application functionality.
- Collaborated with team members using Git/GitHub.

---

# Future Enhancements

- Machine learning based risk prediction
- Advanced analytics dashboard
- Cloud deployment
- Real-time notifications
- Improved user experience and visualization
- Scalable database architecture

---

# License

This project was developed as part of a Software Engineering project for educational purposes.
