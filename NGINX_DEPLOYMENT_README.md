# Bahaane Bazaar — Nginx Deployment ka Complete Guide (Step by Step)

Yeh ek single guide hai jisme website (frontend) + AI chat (backend) + Nginx setup —
sab steps ek jagah hain, top se bottom follow karte jao.

---

## Cheezein jo chahiye honi pehle

- Ek server/VPS (Ubuntu/Debian) jahan aap root/sudo access rakhte ho
- Domain (optional — IP address se bhi chal jayega test ke liye)
- Anthropic API key (https://console.anthropic.com se, "API Keys" section)

---

## STEP 1 — Server update karo aur Nginx install karo

```bash
sudo apt update && sudo apt upgrade -y
sudo apt install -y nginx
sudo systemctl enable nginx
sudo systemctl start nginx
```

Check karo nginx chal raha hai:
```bash
sudo systemctl status nginx
```

---

## STEP 2 — Website (frontend) files copy karo

Apne zip se `bahaane-bazaar` folder ko server pe upload karo (scp/sftp se), fir:

```bash
sudo mkdir -p /var/www/bahaane-bazaar
sudo cp -r bahaane-bazaar/index.html bahaane-bazaar/css bahaane-bazaar/js /var/www/bahaane-bazaar/

sudo chown -R www-data:www-data /var/www/bahaane-bazaar
sudo chmod -R 755 /var/www/bahaane-bazaar
```

---

## STEP 3 — Node.js install karo (backend/AI chat ke liye)

```bash
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs
node -v        # 18 ya usse upar dikhna chahiye
```

---

## STEP 4 — Backend (AI chat server) setup karo

```bash
sudo mkdir -p /opt/bahaane-bot-backend
sudo cp -r bahaane-bazaar/backend/* /opt/bahaane-bot-backend/
cd /opt/bahaane-bot-backend

# .env file banao aur apni real API key daalo
sudo cp .env.example .env
sudo nano .env
```

`.env` file ke andar yeh line edit karo (apni real key daal kar):
```
ANTHROPIC_API_KEY=sk-ant-api03-apni-real-key-yahan
PORT=3000
```
Save karo (Ctrl+O, Enter, Ctrl+X — nano mein).

Dependencies install karo:
```bash
sudo npm install
```

---

## STEP 5 — Backend ko hamesha chalu rakho (PM2)

```bash
sudo npm install -g pm2
cd /opt/bahaane-bot-backend
pm2 start server.js --name bahaane-bot
pm2 save
pm2 startup
```

`pm2 startup` jo command output karega, usko copy karke run karo — isse server restart hone par bhi backend automatically chalu ho jayega.

Check karo backend zinda hai:
```bash
curl http://localhost:3000/api/health
# Output: {"status":"ok"}
```

---

## STEP 6 — Nginx config lagao

```bash
sudo cp bahaane-bazaar/nginx-bahaanebazaar.conf /etc/nginx/sites-available/bahaanebazaar
sudo ln -s /etc/nginx/sites-available/bahaanebazaar /etc/nginx/sites-enabled/
```

Config file kholo aur `server_name` line edit karo:
```bash
sudo nano /etc/nginx/sites-available/bahaanebazaar
```
- Agar domain hai: `server_name bahaanebazaar.com www.bahaanebazaar.com;`
- Agar abhi domain nahi hai: `server_name _;` (matlab koi bhi domain/IP accept karega)

---

## STEP 7 — Config test karo aur Nginx reload karo

```bash
sudo nginx -t
```
"syntax is ok" + "test is successful" aana chahiye. Agar error aaye, error message padho — usme line number bhi milega.

Sab theek hone par:
```bash
sudo systemctl reload nginx
```

---

## STEP 8 — Test karo

Browser mein kholo:
```
http://your-server-ip/
```
(ya apna domain, agar set kiya hai)

- Website dikhni chahiye
- Bottom-right corner mein 🤖 chat bubble dikhega
- Usme kuch type karke bhejo — AI ka jawab aana chahiye

---

## STEP 9 — (Optional but recommended) Free HTTPS lagao

Agar domain set kar diya hai:
```bash
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d bahaanebazaar.com -d www.bahaanebazaar.com
```
Certbot khud nginx config update kar dega aur auto-renewal bhi set kar dega.

---

## Kuch kaam na kare to yeh check karo

| Problem | Check karo |
|---|---|
| Website hi nahi khul rahi | `sudo nginx -t` aur `sudo systemctl status nginx` |
| Website khul rahi par chat kaam nahi kar raha | `pm2 logs bahaane-bot` (backend ka error dikhega) |
| "502 Bad Gateway" chat pe | Backend chal raha hai ya nahi: `curl http://localhost:3000/api/health` |
| Chat "Server se connect nahi ho paya" bolta hai | Nginx error log dekho: `sudo tail -f /var/log/nginx/bahaanebazaar-error.log` |
| AI jawab nahi de raha, error aata hai | `.env` mein API key sahi hai ya nahi check karo, aur Anthropic console mein billing credit hai ya nahi |

---

## Future me update karna ho to

```bash
# Website update karne ke liye
sudo cp -r naya-bahaane-bazaar/index.html naya-bahaane-bazaar/css naya-bahaane-bazaar/js /var/www/bahaane-bazaar/

# Backend update karne ke liye
cd /opt/bahaane-bot-backend
# naye server.js/package.json copy karo, fir:
sudo npm install
pm2 restart bahaane-bot
```

Bas itna hi — sab steps complete. Koi bhi step pe stuck ho jao, error message paste kar dena. 🚀
