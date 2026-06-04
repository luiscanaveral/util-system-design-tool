import { ServiceCategory } from '../types.js';

export const CATEGORY_COLORS: Record<string, string> = {
  'Compute': '#e74c3c',
  'Storage': '#27ae60',
  'Database': '#2980b9',
  'Networking & CDN': '#16a085',
  'Messaging': '#f39c12',
  'Security & Identity': '#8e44ad',
  'Developer Tools': '#0ea5e9',
  'Analytics': '#d97706',
  'Management & Monitoring': '#475569',
};

export const SERVICES: ServiceCategory[] = [
  {
    category: 'Compute',
    items: [
      { id: 'lambda', name: 'Lambda', icon: 'λ', description: 'Run code without provisioning or managing servers' },
      { id: 'ec2', name: 'EC2', icon: '🖥', description: 'Virtual servers in the cloud' },
      { id: 'ecs', name: 'ECS', icon: '📦', description: 'Run and manage Docker containers at scale' },
      { id: 'eks', name: 'EKS', icon: '⎈', description: 'Managed Kubernetes cluster service' },
      { id: 'fargate', name: 'Fargate', icon: '⚡', description: 'Serverless compute for containers' },
      { id: 'batch', name: 'Batch', icon: '⏳', description: 'Run batch computing workloads at any scale' },
      { id: 'eb', name: 'Elastic Beanstalk', icon: '🌱', description: 'PaaS for deploying and scaling web apps' },
      { id: 'ecr', name: 'ECR', icon: '📋', description: 'Docker container image registry' },
    ],
  },
  {
    category: 'Storage',
    items: [
      { id: 's3', name: 'S3', icon: '📁', description: 'Scalable object storage for any data' },
      { id: 'ebs', name: 'EBS', icon: '💾', description: 'Block storage volumes for EC2 instances' },
      { id: 'efs', name: 'EFS', icon: '🔗', description: 'Managed NFS file system for EC2' },
      { id: 'fsx', name: 'FSx', icon: '📂', description: 'Managed file storage for Windows/Lustre' },
      { id: 'backup', name: 'Backup', icon: '⏱', description: 'Centralised backup across AWS services' },
      { id: 'storage-gateway', name: 'Storage Gateway', icon: '🚪', description: 'Hybrid cloud storage with on-prem access' },
    ],
  },
  {
    category: 'Database',
    items: [
      { id: 'rds', name: 'RDS', icon: '🗃', description: 'Managed relational database (MySQL, Postgres, etc.)' },
      { id: 'dynamodb', name: 'DynamoDB', icon: '⚡', description: 'Managed NoSQL key-value and document database' },
      { id: 'aurora', name: 'Aurora', icon: '🌟', description: 'MySQL/Postgres-compatible relational DB with auto-scaling' },
      { id: 'elasticache', name: 'ElastiCache', icon: '💨', description: 'In-memory caching with Redis or Memcached' },
      { id: 'redshift', name: 'Redshift', icon: '🔴', description: 'Cloud data warehouse for analytics at scale' },
      { id: 'documentdb', name: 'DocumentDB', icon: '🍃', description: 'MongoDB-compatible document database' },
      { id: 'neptune', name: 'Neptune', icon: '🌊', description: 'Managed graph database service' },
      { id: 'timestream', name: 'Timestream', icon: '⏱', description: 'Time-series database for IoT and ops' },
    ],
  },
  {
    category: 'Networking & CDN',
    items: [
      { id: 'vpc', name: 'VPC', icon: '🔲', description: 'Isolated virtual network in the AWS cloud' },
      { id: 'cloudfront', name: 'CloudFront', icon: '🌍', description: 'Content delivery network with low latency' },
      { id: 'route53', name: 'Route 53', icon: '🔗', description: 'DNS routing and domain name registration' },
      { id: 'apigw', name: 'API Gateway', icon: '🚪', description: 'Create, publish and manage REST/WebSocket APIs' },
      { id: 'elb', name: 'ELB', icon: '⚖️', description: 'Distribute traffic across multiple targets' },
      { id: 'natgw', name: 'NAT Gateway', icon: '🔁', description: 'Outbound internet for private subnets' },
      { id: 'vpn', name: 'VPN', icon: '🔒', description: 'Secure connection to AWS over the internet' },
      { id: 'directconnect', name: 'Direct Connect', icon: '🔗', description: 'Dedicated network connection to AWS' },
    ],
  },
  {
    category: 'Messaging',
    items: [
      { id: 'sqs', name: 'SQS', icon: '📨', description: 'Fully managed message queue service' },
      { id: 'sns', name: 'SNS', icon: '📢', description: 'Pub/sub notification service' },
      { id: 'eventbridge', name: 'EventBridge', icon: '🔌', description: 'Serverless event bus for application decoupling' },
      { id: 'stepfunctions', name: 'Step Functions', icon: '🔀', description: 'Visualise and orchestrate distributed workflows' },
      { id: 'mq', name: 'MQ', icon: '📬', description: 'Managed message broker for ActiveMQ/RabbitMQ' },
      { id: 'kinesis', name: 'Kinesis', icon: '🌊', description: 'Real-time streaming data ingestion and processing' },
    ],
  },
  {
    category: 'Security & Identity',
    items: [
      { id: 'iam', name: 'IAM', icon: '🛡', description: 'Manage access keys and permissions for users and roles' },
      { id: 'cognito', name: 'Cognito', icon: '👤', description: 'User sign-up, sign-in and identity federation' },
      { id: 'kms', name: 'KMS', icon: '🔑', description: 'Managed encryption key creation and control' },
      { id: 'sm', name: 'Secrets Manager', icon: '🔐', description: 'Rotate and manage database credentials and secrets' },
      { id: 'waf', name: 'WAF', icon: '🔒', description: 'Web application firewall to filter malicious traffic' },
      { id: 'shield', name: 'Shield', icon: '🛡', description: 'DDoS protection for AWS applications' },
      { id: 'guardduty', name: 'GuardDuty', icon: '👁', description: 'Threat detection for accounts and workloads' },
      { id: 'inspector', name: 'Inspector', icon: '🔍', description: 'Automated vulnerability assessment on EC2 and ECR' },
    ],
  },
  {
    category: 'Developer Tools',
    items: [
      { id: 'codebuild', name: 'CodeBuild', icon: '🏗', description: 'Fully managed CI build service' },
      { id: 'codepipeline', name: 'CodePipeline', icon: '🔧', description: 'Automate release pipelines for fast updates' },
      { id: 'codedeploy', name: 'CodeDeploy', icon: '🚀', description: 'Automated code deployments to any instance' },
      { id: 'cfn', name: 'CloudFormation', icon: '📋', description: 'Infrastructure as code using templates' },
      { id: 'cdk', name: 'CDK', icon: '🧰', description: 'Define cloud infrastructure in familiar programming languages' },
      { id: 'codesuite', name: 'CodeSuite', icon: '💻', description: 'Collection of AWS developer tools' },
    ],
  },
  {
    category: 'Analytics',
    items: [
      { id: 'athena', name: 'Athena', icon: '🏛', description: 'Serverless SQL query engine for data in S3' },
      { id: 'emr', name: 'EMR', icon: '🔮', description: 'Big data platform for Spark, Hadoop, Hive, Presto' },
      { id: 'glue', name: 'Glue', icon: '🧴', description: 'Serverless ETL and data catalog service' },
      { id: 'quicksight', name: 'QuickSight', icon: '📊', description: 'Business intelligence and visualisation service' },
      { id: 'lakeformation', name: 'Lake Formation', icon: '🏞', description: 'Build secure data lakes in days' },
      { id: 'msk', name: 'MSK', icon: '📨', description: 'Managed Apache Kafka streaming service' },
    ],
  },
  {
    category: 'Management & Monitoring',
    items: [
      { id: 'cloudwatch', name: 'CloudWatch', icon: '📈', description: 'Metrics, logs and alarms for AWS resources' },
      { id: 'cloudtrail', name: 'CloudTrail', icon: '📝', description: 'Audit API calls across your AWS account' },
      { id: 'config', name: 'Config', icon: '⚙️', description: 'Track resource configuration changes and compliance' },
      { id: 'ssm', name: 'Systems Manager', icon: '🔧', description: 'Operational dashboard and automation for EC2 and on-prem' },
      { id: 'trustedadvisor', name: 'Trusted Advisor', icon: '💡', description: 'Best-practice checks for cost, performance and security' },
      { id: 'health', name: 'Health', icon: '❤️', description: 'Personalised view of service health and notifications' },
    ],
  },
];

export interface ServiceItem {
  id: string;
  name: string;
  icon: string;
  description?: string;
  category: string;
}

export const services: ServiceItem[] = SERVICES.flatMap(cat =>
  cat.items.map(item => ({ ...item, category: cat.category }))
);
