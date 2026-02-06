interface EnvironmentConfig {
  // API Configuration - Points to your Load Balancer or EC2
  API_URL: string;
  API_TIMEOUT: number;
  
  // S3 Configuration for image uploads
  S3_BUCKET: string;
  S3_REGION: string;
  
  // Optional: CloudFront CDN for faster S3 asset delivery
  CLOUDFRONT_URL?: string;
  
  // Environment
  ENV: 'development' | 'staging' | 'production';
}

const ENV: EnvironmentConfig = {
  // Use your ALB DNS from kubectl get ingress
  API_URL: __DEV__ 
    ? 'http://localhost:3000/api'  // Local development
    : 'http://k8s-producti-backendi-xxxxxxxxxx.us-east-1.elb.amazonaws.com/api',
  
  API_TIMEOUT: 30000,
  
  // Your S3 bucket
  S3_BUCKET: 'eks-app-images-1234567890',
  S3_REGION: 'us-east-1',
  
  CLOUDFRONT_URL: undefined,
  
  ENV: __DEV__ ? 'development' : 'production',
};