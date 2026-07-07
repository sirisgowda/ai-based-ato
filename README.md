# AI-Based Early Warning System for Account Takeover (ATO)

## Initialization & Setup Guide

### Prerequisites

* Install **Node.js**
* Create a free **Ngrok** account and get your authtoken

---

## 1. Install Dependencies

Clone the repository and install required packages:

```bash
npm install
```

(This installs: express, sqlite3, bcryptjs, cors, axios, ua-parser-js)

---

## 2. Configure Ngrok

Link your Ngrok account to your system:

```bash
ngrok config add-authtoken YOUR_AUTH_TOKEN
```

---

## 3. Launch the Application

### Terminal 1: Start Backend Server

```bash
npm start
```

* Runs on port **3000**
* Automatically creates `database.sqlite`

### Terminal 2: Start Ngrok Tunnel

```bash
npx ngrok http 3000
```

(Or use `ngrok.exe http 3000` if installed manually)

---

## 4. Access the Application

* Copy the **Forwarding URL** from Ngrok (e.g., `https://xyz.ngrok-free.app`)
* Open it in your browser
* **Do NOT use** `localhost:3000`

---

## 5. Test the System

* Register a test account
* Perform login attempts
* Observe real-time risk evaluation on the dashboard

---