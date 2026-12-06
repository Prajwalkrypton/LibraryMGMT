# Minikube Setup Guide for LibraryOS

## Prerequisites

Install Minikube (lightweight local Kubernetes):

```powershell
# Using winget (easiest)
winget install Kubernetes.minikube

# Also install kubectl
winget install Kubernetes.kubectl
```

---

## Step 1: Start Minikube

```powershell
minikube start --driver=docker --memory=4096 --cpus=2
# OR if Docker not available:
minikube start --driver=hyperv --memory=4096 --cpus=2
```

## Step 2: Enable Ingress Addon

```powershell
minikube addons enable ingress
```

## Step 3: Build and Load Docker Images into Minikube

Since you're using local images, load them directly:

```powershell
# Point Docker CLI to Minikube's Docker daemon
minikube docker-env | Invoke-Expression

# Build all images
docker build -f Auth_service/Dockerfile -t sovanda07/library-sys-auth-service:1.0.0 .
docker build -f Book_service/Dockerfile -t sovanda07/library-sys-book-service:1.0.0 .
docker build -f Borrow_service/Dockerfile -t sovanda07/library-sys-borrow-service:1.0.0 .
docker build -f API_Gateway/Dockerfile -t sovanda07/library-sys-api-gateway:1.0.0 .
docker build -f frontend/Dockerfile -t sovanda07/library-sys-frontend:1.0.0 .
```

## Step 4: Apply K8s Manifests

```powershell
# Apply in order
kubectl apply -f k8s/namespace.yaml
kubectl apply -f k8s/configmap.yaml
kubectl apply -f k8s/secrets.yaml
kubectl apply -f k8s/shared-pvc.yaml
kubectl apply -f k8s/redis.yaml
kubectl apply -f k8s/auth-service.yaml
kubectl apply -f k8s/book-service.yaml
kubectl apply -f k8s/borrow-service.yaml
kubectl apply -f k8s/api-gateway.yaml
kubectl apply -f k8s/frontend.yaml
kubectl apply -f k8s/ingress.yaml
```

## Step 5: Get Minikube IP

```powershell
minikube ip
# e.g. 192.168.49.2
```

Add this to your `C:\Windows\System32\drivers\etc\hosts` file:
```
192.168.49.2    library.local
```

## Step 6: Access the App

Open browser → http://library.local

## Alternative: Port Forward (No Ingress needed)

```powershell
# Forward the frontend directly (port 8080 avoids Windows excluded port ranges)
kubectl port-forward svc/library-sys-frontend 8080:80 -n library-system

# Forward API Gateway
kubectl port-forward svc/library-sys-api-gateway 4000:4000 -n library-system

# Then open: http://localhost:8080
```

## Useful Commands

```powershell
# Check all pods
kubectl get pods -n library-system

# Check pod logs
kubectl logs -f deployment/library-sys-auth-service -n library-system

# Minikube dashboard (nice UI)
minikube dashboard

# Stop minikube
minikube stop
```

