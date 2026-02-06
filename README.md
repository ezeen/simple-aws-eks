# eks-expo

Full Stack AWS EKS deployment with React Native (Expo) and Node.js.

This project demonstrates a production-ready setup for a full-stack application deployed on Amazon EKS (Elastic Kubernetes Service), featuring a scalable backend and a cross-platform mobile frontend.

## 🏗 Architecture

The architecture consists of:

-   **Mobile App (Expo/React Native)**: Frontend application built with Expo (located in `eks_app/`).
-   **Backend API (Node.js)**: REST API service running in Kubernetes pods (located in `backend/`).
-   **Database (Amazon RDS)**: Managed PostgreSQL database for persistent storage.
-   **Object Storage (Amazon S3)**: For storing user uploads and static assets.
-   **Kubernetes Cluster (EKS)**: Orchestrates the backend services.
-   **Ingress Controller (AWS Load Balancer Controller)**: Manages external access via Application Load Balancer (ALB).

## 🚀 Getting Started

### Prerequisites

Ensure you have the following installed:

-   [Node.js](https://nodejs.org/) (v18+)
-   [Docker](https://www.docker.com/)
-   [AWS CLI](https://aws.amazon.com/cli/) (configured with credentials)
-   `kubectl` (Kubernetes command-line tool)
-   `eksctl` (CLI for Amazon EKS)
-   [Expo CLI](https://docs.expo.dev/get-started/installation/) (`npm install -g expo-cli`)

### Project Structure

```bash
eks-expo/
├── backend/            # Node.js backend API
│   ├── Dockerfile      # Docker build instructions
│   ├── src/            # Source code
│   └── package.json    # Backend dependencies
├── eks_app/            # Expo / React Native mobile app
├── kubernetes/         # Kubernetes manifests
│   ├── deployment.yaml
│   ├── service.yaml
│   ├── ingress.yaml
│   └── ...
├── Setup.md            # Detailed AWS & EKS Setup Guide
└── README.md           # This file
```

### Local Development

1.  **Backend Setup**:
    ```bash
    cd backend
    npm install
    # Set environment variables (create .env or modify config)
    npm start
    ```

2.  **Mobile App Setup**:
    ```bash
    cd eks_app
    npm install
    npx expo start
    ```

## ☁️ Deployment Guide

For detailed instructions on setting up the infrastructure on AWS EKS, including RDS, ECR, and Kubernetes configuration, please refer to the **[Setup.md](./Setup.md)** file.

### Key Deployment Commands

**Build & Push Docker Image:**
```bash
# From project root
docker build -t eks-backend -f backend/Dockerfile backend
# Tag and push (see Setup.md for ECR login details)
docker push $ECR_REPO:latest
```

**Deploy to Kubernetes:**
```bash
kubectl apply -f kubernetes/namespace.yaml
kubectl apply -f kubernetes/deployment.yaml
kubectl apply -f kubernetes/service.yaml
kubectl apply -f kubernetes/ingress.yaml
```

## ⚙️ Configuration

The mobile app configuration is located in `eks_app/src/config/environment.ts`. Ensure the `API_URL` points to your Load Balancer DNS (for production) or localhost (for development).

```typescript
export const ENV = {
  API_URL: __DEV__ 
    ? 'http://localhost:3000/api'
    : 'http://<your-alb-dns>.us-east-1.elb.amazonaws.com/api',
  // ...
};
```

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.
