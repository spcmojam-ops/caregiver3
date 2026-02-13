
# System Architect: Deployment Suite

Ward OS is designed for rapid deployment across varied infrastructure.

## 🛡️ Step 0: HIPAA Environment Checklist
If hosting PHI (Protected Health Information), you MUST follow these steps:

1. **Enable HTTPS**: Never serve `server.js` over plain HTTP. Use Nginx as a reverse proxy with Let's Encrypt certificates.
2. **Disk Encryption**: Ensure the server's hard drive uses dm-crypt/LUKS (Linux) or BitLocker (Windows).
3. **API Security**: Set a strong `SYNC_KEY` in your `.env` file and match it in the App Settings.

---

## 🟢 Option A: Managed Hosting (Vercel or Netlify)
**Recommended for: Zero-Knowledge client nodes (Backend handled separately).**

1. **Connect**: Log into Vercel/Netlify and click "New Project".
2. **Import**: Select your GitHub repository.
3. **Env Vars**: Add your `API_KEY` for Gemini.
4. **Deploy**: Goes live at a secure `https://` address instantly.

---

## 🔵 Option C: Local Dedicated Server (Node.js + SQLite)
**Recommended for: Internal hospital networks requiring local data residency.**

The suite includes a dedicated clinical backend (`server.js`) that uses SQLite for persistent storage.

1. **Install Dependencies**:
   ```bash
   npm install express sqlite3 sqlite cors dotenv
   ```
2. **Configure Security**:
   Create a `.env` file in the root:
   ```env
   PORT=4000
   SYNC_KEY=YourSecretKeyHere
   ```
3. **Start Node**:
   ```bash
   node server.js
   ```

4. **Network Link**:
   - Go to **Settings** in the App.
   - Enter your `Sync API Security Key` (matches `SYNC_KEY`).
   - Enter your `Cloud Sync Endpoint`: `https://[SERVER_IP]:4000/sync`

---

## ⚪ Option B: Professional Nginx Configuration (Example)
To provide the required HTTPS layer, use Nginx:
```nginx
server {
    listen 443 ssl;
    server_name clinical.hospital.local;

    ssl_certificate /etc/letsencrypt/live/clinical.hospital.local/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/clinical.hospital.local/privkey.pem;

    location /sync {
        proxy_pass http://localhost:4000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

---

## 📱 Android "App" Installation
Once live on HTTPS:
1. Open URL in **Chrome** on Android.
2. Tap **Menu (⋮)** -> **Install App**.
3. Use the home screen icon for a full-screen, native clinical experience.
