# Bahaane Bot (AI Chat) — Setup Guide

Ab website mein ek 🤖 chat bubble add ho gaya hai (bottom-right corner). User usme kuch bhi
type kar sakta hai aur AI jawab dega. Isko chalane ke liye 2 hisse hain:

1. **Frontend** (already website mein add ho gaya — `chat-widget.css`, `chat.js`, HTML)
2. **Backend** (`backend/` folder — yeh chhota Node.js server jo Anthropic API ko safely call karta hai)

> ⚠️ Important: API key SIRF backend ke `.env` file mein jaati hai, kabhi bhi frontend code
> mein nahi. Isi liye backend zaroori hai — agar key directly browser JS mein daal di to
> koi bhi inspect karke chura lega.

---

## Step 1 — Anthropic API key lena

1. https://console.anthropic.com par account banayein (ya login karein)
2. "API Keys" section mein ek naya key generate karein
3. Thodi billing credit add karni hogi (pay-as-you-go) — chat ka cost per message bahut kam hota hai

## Step 2 — Server par Node.js install karna

```bash
# Node.js 18+ install karein (Ubuntu/Debian)
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs
node -v   # check karein 18 ya usse upar hai
```

## Step 3 — Backend files copy karna aur dependencies install karna

```bash
sudo mkdir -p /opt/bahaane-bot-backend
sudo cp -r bahaane-bazaar/backend/* /opt/bahaane-bot-backend/
cd /opt/bahaane-bot-backend

# .env file banayein aur apni real API key daalein
sudo cp .env.example .env
sudo nano .env   # ANTHROPIC_API_KEY=sk-ant-... apni real key se replace karein

sudo npm install
```

## Step 4 — Backend ko hamesha chalu rakhna (PM2 se)

Server restart hone par bhi backend automatically chale, isliye PM2 use karein:

```bash
sudo npm install -g pm2
cd /opt/bahaane-bot-backend
pm2 start server.js --name bahaane-bot
pm2 save
pm2 startup    # yeh command jo output de, usko run karein — boot pe auto-start ho jayega
```

Check karne ke liye:
```bash
pm2 logs bahaane-bot       # live logs dekhein
curl http://localhost:3000/api/health   # {"status":"ok"} aana chahiye
```

## Step 5 — Website files copy karna (agar pehle se nahi kiya)

```bash
sudo mkdir -p /var/www/bahaane-bazaar
sudo cp -r bahaane-bazaar/index.html bahaane-bazaar/css bahaane-bazaar/js /var/www/bahaane-bazaar/
sudo chown -R www-data:www-data /var/www/bahaane-bazaar
```

## Step 6 — Nginx config laga na (with chat proxy)

```bash
sudo cp bahaane-bazaar/nginx-bahaanebazaar.conf /etc/nginx/sites-available/bahaanebazaar
sudo ln -s /etc/nginx/sites-available/bahaanebazaar /etc/nginx/sites-enabled/
```

`server_name` line mein apna domain daal dein, fir:

```bash
sudo nginx -t
sudo systemctl reload nginx
```

## Step 7 — Test karna

Browser mein apni website kholein, bottom-right corner mein 🤖 button dikhega.
Usme kuch bhi type karke bhejein — jawab aana chahiye.

Agar jawab nahi aaye:
```bash
pm2 logs bahaane-bot              # backend ka error dekhein
sudo tail -f /var/log/nginx/bahaanebazaar-error.log   # nginx ka error dekhein
```

---

## Important Notes

- **Cost control**: `server.js` mein ek simple rate-limiter laga hua hai (15 messages/minute per IP) — isse bill control mein rehta hai. Agar zyaada traffic expect hai to is limit ko adjust kar lein.
- **CORS**: Abhi `cors()` sab domains allow karta hai. Production mein isko apne domain tak restrict kar dein — `server.js` mein `app.use(cors())` ko isse replace karein:
  ```js
  app.use(cors({ origin: 'https://bahaanebazaar.com' }));
  ```
- **HTTPS**: Agar aapne Certbot se SSL lagaya hai, koi extra config nahi chahiye — Nginx proxy waise hi kaam karega.
- **Model**: Backend abhi `claude-sonnet-4-6` use kar raha hai. Agar sasta/halka model chahiye, `server.js` mein model name change kar sakte hain.
