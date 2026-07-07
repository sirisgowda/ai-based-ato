# AI-Based Early Warning System for Account Takeover (ATO)

## Overview

The **AI-Based Early Warning System for Account Takeover (ATO)** is a software engineering project that focuses on building an intelligent backend system to detect suspicious account activities and provide early warnings against possible account compromise.

The application analyzes user login behavior, device information, and access patterns to calculate risk levels and improve account security.

The project demonstrates backend development, authentication systems, database integration, API development, and real-time risk monitoring.

---

# Key Features

- User registration and authentication system
- Secure password encryption
- User activity monitoring
- Device and browser information tracking
- Suspicious login detection
- Risk-based account analysis
- Real-time security warnings
- Automated database management
- REST API based backend architecture

---

# System Architecture
             Client
               |
               |
               v
        Ngrok Tunnel
               |
               |
               v
      Node.js Express Server
               |
  --------------------------------
  |              |               |
  v              v               v
  
  Authentication Risk Analysis User Tracking
Service Engine Module
| | |
--------------------------------
|
v
SQLite Database
|
v
Risk Score Generation
& Warning System

---

# Technology Stack

## Backend Development

- Node.js
- Express.js

## Database

- SQLite

## Security Libraries

- bcrypt.js
- CORS
- User-Agent Parser

## Development Tools

- Git
- GitHub
- npm
- Ngrok

---

# Project Workflow

1. User creates an account and logs into the system.
2. Authentication service validates user credentials.
3. System collects login-related information:
   - Device details
   - Browser information
   - Access patterns
4. Risk analysis module evaluates suspicious activities.
5. System generates an early warning if abnormal behavior is detected.
6. Data is stored and managed using SQLite.

---

# Installation & Setup Guide

## Prerequisites

Install:

- Node.js
- Ngrok

Create a free Ngrok account and generate your authentication token.

---

## 1. Clone Repository

```bash
git clone https://github.com/YOUR_USERNAME/ai-based-ato.git

cd ai-based-ato

2. Install Dependencies

Run:
npm install

Installed packages include:

express
sqlite3
bcryptjs
cors
axios
ua-parser-js

3. Configure Ngrok

Connect your Ngrok account:

ngrok config add-authtoken YOUR_AUTH_TOKEN
Running the Application
Start Backend Server

Run:

npm start

Backend runs on:

Port 3000

The application automatically creates:

database.sqlite
Start Ngrok Tunnel

Open another terminal:

npx ngrok http 3000

or:

ngrok.exe http 3000
Access Application

Ngrok provides a forwarding URL:

Example:

https://xyz.ngrok-free.app

Open this URL in your browser.

Do not use:

localhost:3000

Testing
Test the application by:
Creating a new user account
Performing login operations
Testing multiple login attempts
Checking device/browser detection
Observing generated risk warnings

Software Engineering Concepts Implemented
Client-server architecture
REST API design
Backend service development
Authentication and authorization
Database integration
Modular application structure
Version control using Git
Deployment using tunneling services

Team Contribution
Developed as a collaborative Software Engineering project.

My Contribution
Worked on backend application setup
Assisted in implementing and testing system features
Managed project documentation
Used Git/GitHub for collaboration
Performed application testing and debugging
Future Improvements
Machine learning based prediction model
Cloud deployment
Scalable database migration
Advanced analytics dashboard
Real-time notification system
Microservices based architecture

License
This project was developed for academic and software engineering purposes.
