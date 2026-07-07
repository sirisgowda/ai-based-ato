const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcryptjs');
const cors = require('cors');
const axios = require('axios');
const path = require('path');
const crypto = require('crypto');
const UAParser = require('ua-parser-js');

const app = express();
app.set('trust proxy', true); 
app.use(express.json());
app.use(cors());
app.use(express.static(path.join(__dirname, 'public')));

// --- POC STATE ---
// We use a global variable for the VPN Killswitch to keep the POC simple for your demo.
let vpnStrictBlock = false; 

// Initialize SQLite Database
const db = new sqlite3.Database('./database.sqlite', (err) => {
    if (err) console.error("Database connection error:", err);
    else console.log("Connected to SQLite database.");
});

// Create Tables
db.serialize(() => {
    db.run(`CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        email TEXT UNIQUE,
        password TEXT,
        failed_attempts INTEGER DEFAULT 0,
        locked_until DATETIME
    )`);

    db.run(`CREATE TABLE IF NOT EXISTS login_history (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER,
        ip TEXT,
        device TEXT,
        country TEXT,
        city TEXT,
        is_vpn BOOLEAN,
        timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
        risk_score INTEGER,
        risk_level TEXT,
        reasons TEXT,
        success BOOLEAN
    )`);
});

// Helper: Have I Been Pwned (HIBP) Password Check
async function isPasswordCompromised(password) {
    const hash = crypto.createHash('sha1').update(password).digest('hex').toUpperCase();
    const prefix = hash.slice(0, 5);
    const suffix = hash.slice(5);
    try {
        const res = await axios.get(`https://api.pwnedpasswords.com/range/${prefix}`);
        return res.data.includes(suffix);
    } catch (e) {
        return false; // Fail open if API is down
    }
}

// Helper: Fetch IP Metadata
async function getIpData(ip) {
    if (ip === '127.0.0.1' || ip === '::1') {
        return { country: 'Local', city: 'Local', proxy: false, hosting: false };
    }
    try {
        const res = await axios.get(`http://ip-api.com/json/${ip}?fields=status,country,city,proxy,hosting`);
        if (res.data.status === 'success') return res.data;
    } catch (e) {
        console.error("IP lookup failed", e.message);
    }
    return { country: 'Unknown', city: 'Unknown', proxy: false, hosting: false };
}

// Risk Engine Evaluator
async function evaluateRisk(userId, ipData, device, reqTime, isCompromised) {
    let score = 0;
    let reasons = [];

    // 1. Password Breach Check
    if (isCompromised) {
        score += 30;
        reasons.push("⚠️ Password found in known global data breach (HIBP API)");
    }

    // 2. VPN / Proxy Check
    if (ipData.proxy || ipData.hosting) {
        score += 40;
        reasons.push("VPN, Proxy, or Hosting Provider detected");
    }

    // 3. Unusual Time Check (e.g., 2 AM - 5 AM)
    const hour = new Date(reqTime).getHours();
    if (hour >= 2 && hour <= 5) {
        score += 15;
        reasons.push("Unusual login time (Late Night)");
    }

    // Fetch user's past successful logins
    return new Promise((resolve) => {
        db.all(`SELECT * FROM login_history WHERE user_id = ? AND success = 1 ORDER BY timestamp DESC LIMIT 5`, [userId], (err, rows) => {
            if (rows && rows.length > 0) {
                const knownIps = new Set(rows.map(r => r.ip));
                const knownDevices = new Set(rows.map(r => r.device));
                const knownCountries = new Set(rows.map(r => r.country));

                if (!knownIps.has(ipData.query || ipData.ip)) {
                    score += 15;
                    reasons.push("New IP Address");
                }

                if (!knownDevices.has(device)) {
                    score += 20;
                    reasons.push("Unrecognized Device / Browser");
                }

                if (!knownCountries.has(ipData.country) && ipData.country !== 'Local') {
                    score += 40;
                    reasons.push(`Impossible Travel: Login from new country (${ipData.country})`);
                }
            } else {
                reasons.push("First time login (Establishing baseline)");
            }

            score = Math.min(score, 100);

            let level = 'LOW';
            if (score >= 40 && score < 75) level = 'MEDIUM';
            if (score >= 75) level = 'HIGH';

            resolve({ score, level, reasons });
        });
    });
}

// API: Toggle VPN Killswitch
app.get('/api/settings/vpn', (req, res) => res.json({ strictMode: vpnStrictBlock }));
app.post('/api/settings/vpn', (req, res) => {
    vpnStrictBlock = req.body.strictMode;
    res.json({ success: true, strictMode: vpnStrictBlock });
});

// API: Register
app.post('/api/register', async (req, res) => {
    const { email, password } = req.body;
    const hashedPassword = await bcrypt.hash(password, 10);

    db.run(`INSERT INTO users (email, password) VALUES (?, ?)`, [email, hashedPassword], function(err) {
        if (err) return res.status(400).json({ error: "Email already exists" });
        res.json({ message: "User registered successfully" });
    });
});

// API: Login & Risk Assessment
app.post('/api/login', async (req, res) => {
    const { email, password } = req.body;
    
    let ip = req.headers['x-forwarded-for']?.split(',')[0].trim() || req.ip;
    if (ip.startsWith('::ffff:')) ip = ip.substring(7);

    // Forensic Device Parsing
    const rawUA = req.get('User-Agent') || '';
    const parser = new UAParser(rawUA);
    const browser = parser.getBrowser().name || 'Unknown Browser';
    const os = parser.getOS().name || 'Unknown OS';
    const cleanDevice = `${browser} on ${os}`;
    
    const reqTime = new Date().toISOString();

    db.get(`SELECT * FROM users WHERE email = ?`, [email], async (err, user) => {
        if (!user) return res.status(401).json({ error: "Invalid credentials" });

        if (user.locked_until && new Date() < new Date(user.locked_until)) {
            return res.status(403).json({ error: "Account locked due to multiple failed attempts." });
        }

        const ipData = await getIpData(ip);
        ipData.ip = ip;

        // ACTIVE DEFENSE: VPN Killswitch Check
        if (vpnStrictBlock && (ipData.proxy || ipData.hosting)) {
            // Log the blocked attempt silently
            db.run(`INSERT INTO login_history (user_id, ip, device, country, city, is_vpn, timestamp, risk_score, risk_level, reasons, success) 
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`, 
                    [user.id, ip, cleanDevice, ipData.country, ipData.city, 1, reqTime, 100, 'HIGH', JSON.stringify(["BLOCKED BY STRICT VPN POLICY"]), 0]);
            
            return res.status(403).json({ error: "Network Policy Violation: VPNs and Proxies are strictly forbidden." });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        const isCompromised = await isPasswordCompromised(password);
        
        const riskAnalysis = await evaluateRisk(user.id, ipData, cleanDevice, reqTime, isCompromised);

        if (!isMatch) {
            const failedAttempts = user.failed_attempts + 1;
            let query = `UPDATE users SET failed_attempts = ? WHERE id = ?`;
            let params = [failedAttempts, user.id];

            if (failedAttempts >= 5) { 
                const lockTime = new Date(Date.now() + 15 * 60000).toISOString(); 
                query = `UPDATE users SET failed_attempts = 0, locked_until = ? WHERE id = ?`;
                params = [lockTime, user.id];
            }
            db.run(query, params);

            db.run(`INSERT INTO login_history (user_id, ip, device, country, city, is_vpn, timestamp, risk_score, risk_level, reasons, success) 
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`, 
                    [user.id, ip, cleanDevice, ipData.country, ipData.city, ipData.proxy?1:0, reqTime, riskAnalysis.score, riskAnalysis.level, JSON.stringify(riskAnalysis.reasons), 0]);

            return res.status(401).json({ error: "Invalid credentials", risk: riskAnalysis });
        }

        db.run(`UPDATE users SET failed_attempts = 0, locked_until = NULL WHERE id = ?`, [user.id]);

        db.run(`INSERT INTO login_history (user_id, ip, device, country, city, is_vpn, timestamp, risk_score, risk_level, reasons, success) 
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`, 
                [user.id, ip, cleanDevice, ipData.country, ipData.city, ipData.proxy?1:0, reqTime, riskAnalysis.score, riskAnalysis.level, JSON.stringify(riskAnalysis.reasons), 1]);

        res.json({ message: "Login successful", userId: user.id, riskAnalysis });
    });
});

// API: Get History
app.get('/api/history/:userId', (req, res) => {
    db.all(`SELECT * FROM login_history WHERE user_id = ? ORDER BY timestamp DESC LIMIT 20`, [req.params.userId], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows.map(row => ({
            ...row,
            reasons: JSON.parse(row.reasons),
            is_vpn: row.is_vpn === 1
        })));
    });
});

const PORT = 3000;
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));