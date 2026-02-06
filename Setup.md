✅ EKS COMPLETE SETUP
Part 0 — IMPORTANT PROJECT STRUCTURE

Your repo MUST look like this:

eks-expo/
├── backend/
│   ├── Dockerfile
│   ├── package.json
│   ├── package-lock.json
│   └── src/
│        └── server.js
│
├── kubernetes/
│   ├── deployment.yaml
│   ├── service.yaml
│   ├── ingress.yaml
│   ├── configmap.yaml
│   └── namespace.yaml
│
├── mobile_app/

🚨 Critical Rules
✔ package.json MUST exist inside backend folder
backend/package.json

✔ Server entry must match Docker CMD

If your file is:

backend/src/server.js


Your Dockerfile must run:

node src/server.js


NOT:

node server.js

Part 1 — Backend Container Setup
Step 1 — Modern Production Dockerfile 

Create:

backend/Dockerfile

# ----------- BUILD STAGE ----------
FROM node:20-alpine AS builder

WORKDIR /app

COPY package*.json ./

# Deterministic install
RUN npm ci

COPY . .

# ----------- PRODUCTION STAGE ----------
FROM node:20-alpine

RUN addgroup -S nodejs && adduser -S nodejs -G nodejs

WORKDIR /app

COPY --from=builder /app ./

RUN npm prune --omit=dev

USER nodejs

EXPOSE 3000

CMD ["node", "src/server.js"]

Step 2 — .dockerignore
node_modules
.git
.env
*.log

Part 2 — Building Image 

⚠️ You MUST build using backend as context.

From project root:

docker build -t eks-backend -f backend/Dockerfile backend

If You See This Error
ENOENT package.json

✔ Fix

You are building from wrong folder.

Part 3 — ECR Setup
Step 3.1 — Create Repository
aws ecr create-repository --repository-name eks-backend

Step 3.2 — Export Repository Variable
export ECR_REPO=$(aws ecr describe-repositories \
--repository-names eks-backend \
--query 'repositories[0].repositoryUri' \
--output text)

Step 3.3 — Verify Variable
echo $ECR_REPO


You MUST see something like:

133560178605.dkr.ecr.us-east-1.amazonaws.com/eks-backend

Step 3.4 — Login To ECR (Fixes 403 Push Error)
aws ecr get-login-password --region us-east-1 | \
docker login --username AWS --password-stdin $ECR_REPO

Step 3.5 — Tag + Push Image
docker tag eks-backend:latest $ECR_REPO:v1.0.0
docker tag eks-backend:latest $ECR_REPO:latest

docker push $ECR_REPO:v1.0.0
docker push $ECR_REPO:latest

🚨 Troubleshooting ECR Push
❌ Error: 403 Forbidden
Cause

Not logged into ECR

Fix

Re-run login command above.

❌ Error: No such image eks-backend
Cause

Image build failed earlier.

Fix
docker images


Verify image exists.

Part 4 — Kubernetes Deployment
Step 4.1 — Namespace
kubectl apply -f kubernetes/namespace.yaml

Step 4.2 — Update Deployment Image

Replace:

image: REPLACE_ME


With:

image: $ECR_REPO:latest

Step 4.3 — Deploy
kubectl apply -f kubernetes/deployment.yaml

Part 5 — CrashLoopBackOff Fix Guide
❌ Error:
Cannot find module /app/src/server.js

Cause

Docker CMD path incorrect.

Fix

Ensure:

CMD ["node", "src/server.js"]

❌ Error: Container exits instantly

Check logs:

kubectl logs POD_NAME -n production

Part 6 — Database (RDS) Setup
⚠️ IMPORTANT Networking Concept

RDS inside private subnet cannot be accessed from:

✔ Your laptop
✔ kubectl exec
✔ public internet

It can ONLY be accessed from:

✔ EKS nodes
✔ Bastion EC2 inside VPC

Part 7 — Installing PostgreSQL Client
Ubuntu / WSL
sudo apt update
sudo apt install postgresql-client -y

Part 8 — Connecting To RDS
Step 8.1 — Verify RDS Security Group

Allow inbound:

Port: 5432
Source: EKS Node Security Group

Step 8.2 — Connect Using Bastion or EC2
psql -h RDS_ENDPOINT -U postgres -d appdb

🚨 Troubleshooting RDS Connection
❌ Timeout Error
connection timed out

Causes

• Wrong security group
• RDS not publicly accessible
• Running from laptop

✔ Fix Checklist
1 — Confirm SG Allows EKS
aws ec2 authorize-security-group-ingress

2 — Confirm RDS Running
aws rds describe-db-instances

3 — Confirm Private Subnet Routing
Part 9 — Why kubectl exec psql Failed
❌ Error:
psql executable not found

Cause

Backend container does NOT include postgres client.

✔ Solutions

Option A — Install locally (recommended)

Option B — Create debug pod:

kubectl run postgres-client \
--rm -it \
--image=postgres \
--namespace production \
-- bash


Then run:

psql -h RDS_ENDPOINT -U postgres -d appdb

Part 10 — Verify Pods Running
kubectl get pods -n production


Expected:

READY 1/1 Running

Part 11 — Service + Ingress
kubectl apply -f kubernetes/service.yaml
kubectl apply -f kubernetes/ingress.yaml

Get Load Balancer URL
kubectl get ingress -n production

Part 12 — Testing API
curl http://ALB_DNS/health

Part 13 — Updating Deployment
docker build -t eks-backend -f backend/Dockerfile backend
docker tag eks-backend $ECR_REPO:v1.0.1
docker push $ECR_REPO:v1.0.1

kubectl set image deployment/backend-deployment \
backend=$ECR_REPO:v1.0.1 \
-n production

Part 14 — Debugging Cheat Sheet
View Logs
kubectl logs -f POD_NAME -n production

Enter Container
kubectl exec -it POD_NAME -n production -- sh

Restart Deployment
kubectl rollout restart deployment backend-deployment -n production

Describe Pod
kubectl describe pod POD_NAME -n production

Part 15 — Most Common Mistakes (Real World)
❌ npm ENOENT package.json

➡ Build context wrong

❌ Docker push 403

➡ Forgot ECR login

❌ CrashLoopBackOff server.js

➡ Wrong CMD path

❌ $ECR_REPO empty

➡ Forgot export command

❌ psql not found

➡ Container lacks postgres client

❌ RDS Timeout

➡ Security group or subnet issue

Final Architecture
Mobile App
    ↓
ALB Ingress
    ↓
EKS Cluster
    ↓
Backend Pods
    ↓
RDS PostgreSQL
    ↓
S3 Storage