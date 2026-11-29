# WorkSphere Cloud Deployment Guide (₹0 Free-Tier Target)

## Option A: AWS EC2 + Docker Compose (Free Tier)

### 1. AWS Services & Concepts
- **AWS EC2:** Virtual Linux server (Ubuntu 24.04 LTS, Free-tier eligible `t2.micro` or `t3.micro` depending on region).
- **Security Group (Firewall):** Allow inbound ports `22` (SSH – restrict to your IP), `80` (HTTP), and `443` (HTTPS). Keep PostgreSQL port `5432` **closed** to the public internet.
- **AWS IAM:** Create a least-privilege IAM user/role instead of using the root AWS account for daily operations.
- **AWS S3:** Object storage bucket for future database backups (`pg_dump`) or employee document uploads.
- **AWS CloudWatch:** Monitor EC2 CPU/network metrics and configure a **Billing Alarm** ($0 / $1 threshold) to avoid unexpected charges.

### 2. Deploy Steps on Ubuntu EC2
```bash
# 1. SSH into your EC2 instance
ssh -i worksphere-key.pem ubuntu@<EC2_PUBLIC_IP>

# 2. Install Docker & Docker Compose
sudo apt update && sudo apt install -y docker.io docker-compose-v2
sudo usermod -aG docker $USER
# Log out and log back in

# 3. Clone repository and configure production secrets
git clone https://github.com/Vipulcoder666/WorkSphere---A-SaaS-Application.git
cd WorkSphere---A-SaaS-Application

# Create a root .env file for docker-compose
cat <<EOF > .env
POSTGRES_PASSWORD=strong_random_db_password_here
JWT_SECRET=strong_random_64_char_jwt_secret_here
EOF

# 4. Build and start containers in detached mode
docker compose up -d --build
```

### 3. Cost-Safety Checklist
- Verify current AWS Free Tier eligibility before launching resources.
- Never commit `.env` or AWS credentials to GitHub.
- Stop or terminate unused EC2 instances when not in use.

---

## Option B: Render Free Alternative (No Credit Card Required)
1. Push repository to GitHub.
2. Create a free **PostgreSQL** database on Render (note: free Render DBs have expiration limits).
3. Create a **Web Service** for `backend/` (`npm install && npx prisma generate`, start command: `npx prisma migrate deploy && node src/server.js`) with `DATABASE_URL` and `JWT_SECRET` env vars.
4. Create a **Static Site** for `frontend/` (`npm install && npm run build`, publish dir: `dist`) with `VITE_API_URL` pointing to your Render backend URL.
