import { ComponentType, PortPosition, ConnectionStyle } from '../types.js';
import { state, clearAll } from '../state/store.js';
import { addComponent } from '../state/store.js';
import { renderAllConnections, completeConnection } from '../utils/connections.js';

interface SampleDef {
  id: string;
  title: string;
  description: string;
  complexity: 'simple' | 'medium' | 'complex';
  comps: { type: ComponentType; serviceId: string | null; name: string; category: string | null; icon: string | null; x: number; y: number }[];
  conns: { srcIdx: number; srcPort: PortPosition; tgtIdx: number; tgtPort: PortPosition; style?: ConnectionStyle }[];
}

const samples: SampleDef[] = [
  {
    id: 'simple-web',
    title: 'Simple Web App',
    description: 'Static assets via CloudFront, API backend with Lambda + DynamoDB, async job queue via SQS.',
    complexity: 'simple',
    comps: [
      { type: 'text', serviceId: null, name: 'Users', category: null, icon: null, x: 60, y: 150 },
      { type: 'service', serviceId: 'cloudfront', name: 'CloudFront', category: 'Networking & CDN', icon: '⚡', x: 260, y: 110 },
      { type: 'service', serviceId: 's3', name: 'S3', category: 'Storage', icon: '🗄', x: 480, y: 100 },
      { type: 'service', serviceId: 'apigw', name: 'API Gateway', category: 'Networking & CDN', icon: '🚪', x: 260, y: 230 },
      { type: 'service', serviceId: 'lambda', name: 'Lambda', category: 'Compute', icon: 'λ', x: 480, y: 220 },
      { type: 'service', serviceId: 'dynamodb', name: 'DynamoDB', category: 'Database', icon: '⚡', x: 700, y: 200 },
      { type: 'service', serviceId: 'sqs', name: 'SQS', category: 'Integration', icon: '📨', x: 700, y: 300 },
    ],
    conns: [
      { srcIdx: 0, srcPort: 'e', tgtIdx: 1, tgtPort: 'w' },
      { srcIdx: 0, srcPort: 'e', tgtIdx: 3, tgtPort: 'w' },
      { srcIdx: 1, srcPort: 'e', tgtIdx: 2, tgtPort: 'w' },
      { srcIdx: 3, srcPort: 'e', tgtIdx: 4, tgtPort: 'w' },
      { srcIdx: 4, srcPort: 'e', tgtIdx: 5, tgtPort: 'w' },
      { srcIdx: 4, srcPort: 's', tgtIdx: 6, tgtPort: 'w', style: 'async' },
    ],
  },
  {
    id: 'microservices',
    title: 'Microservices on ECS',
    description: 'ALB routes to three containerised services. Each service has its own data store, with async messaging between them.',
    complexity: 'medium',
    comps: [
      { type: 'text', serviceId: null, name: 'Clients', category: null, icon: null, x: 40, y: 200 },
      { type: 'service', serviceId: 'elb', name: 'ALB', category: 'Networking & CDN', icon: '⚖️', x: 220, y: 190 },
      { type: 'service', serviceId: 'ecs', name: 'Web App', category: 'Compute', icon: '📦', x: 440, y: 100 },
      { type: 'service', serviceId: 'ecs', name: 'Orders API', category: 'Compute', icon: '📦', x: 440, y: 200 },
      { type: 'service', serviceId: 'ecs', name: 'Users API', category: 'Compute', icon: '📦', x: 440, y: 300 },
      { type: 'service', serviceId: 'rds', name: 'RDS', category: 'Database', icon: '🗃', x: 660, y: 90 },
      { type: 'service', serviceId: 'dynamodb', name: 'DynamoDB', category: 'Database', icon: '⚡', x: 660, y: 190 },
      { type: 'service', serviceId: 'rds', name: 'RDS', category: 'Database', icon: '🗃', x: 660, y: 290 },
      { type: 'service', serviceId: 'sqs', name: 'SQS', category: 'Integration', icon: '📨', x: 660, y: 390 },
    ],
    conns: [
      { srcIdx: 0, srcPort: 'e', tgtIdx: 1, tgtPort: 'w' },
      { srcIdx: 1, srcPort: 'e', tgtIdx: 2, tgtPort: 'w' },
      { srcIdx: 1, srcPort: 'e', tgtIdx: 3, tgtPort: 'w' },
      { srcIdx: 1, srcPort: 'e', tgtIdx: 4, tgtPort: 'w' },
      { srcIdx: 2, srcPort: 'e', tgtIdx: 5, tgtPort: 'w' },
      { srcIdx: 3, srcPort: 'e', tgtIdx: 6, tgtPort: 'w' },
      { srcIdx: 4, srcPort: 'e', tgtIdx: 7, tgtPort: 'w' },
      { srcIdx: 4, srcPort: 's', tgtIdx: 8, tgtPort: 'w', style: 'async' },
    ],
  },
  {
    id: 'data-pipeline',
    title: 'Real-Time Data Pipeline',
    description: 'Stream ingestion via Kinesis, processed by Lambda, landed in S3. Catalogued with Glue, queried with Athena, visualised in QuickSight.',
    complexity: 'complex',
    comps: [
      { type: 'text', serviceId: null, name: 'IoT Devices', category: null, icon: null, x: 30, y: 150 },
      { type: 'service', serviceId: 'kinesis', name: 'Kinesis', category: 'Integration', icon: '🌊', x: 220, y: 140 },
      { type: 'service', serviceId: 'lambda', name: 'Lambda', category: 'Compute', icon: 'λ', x: 420, y: 130 },
      { type: 'service', serviceId: 's3', name: 'S3', category: 'Storage', icon: '🗄', x: 620, y: 120 },
      { type: 'service', serviceId: 'glue', name: 'Glue', category: 'Analytics', icon: '🧴', x: 620, y: 260 },
      { type: 'service', serviceId: 'athena', name: 'Athena', category: 'Analytics', icon: '🏛', x: 820, y: 250 },
      { type: 'service', serviceId: 'quicksight', name: 'QuickSight', category: 'Analytics', icon: '📊', x: 1020, y: 240 },
      { type: 'service', serviceId: 'emr', name: 'EMR', category: 'Analytics', icon: '🔮', x: 820, y: 140 },
      { type: 'note', serviceId: null, name: 'Batch processing for large datasets', category: null, icon: null, x: 800, y: 370 },
    ],
    conns: [
      { srcIdx: 0, srcPort: 'e', tgtIdx: 1, tgtPort: 'w' },
      { srcIdx: 1, srcPort: 'e', tgtIdx: 2, tgtPort: 'w' },
      { srcIdx: 2, srcPort: 'e', tgtIdx: 3, tgtPort: 'w' },
      { srcIdx: 3, srcPort: 's', tgtIdx: 4, tgtPort: 'n', style: 'async' },
      { srcIdx: 4, srcPort: 'e', tgtIdx: 5, tgtPort: 'w' },
      { srcIdx: 5, srcPort: 'e', tgtIdx: 6, tgtPort: 'w' },
      { srcIdx: 3, srcPort: 's', tgtIdx: 7, tgtPort: 'n' },
    ],
  },
  {
    id: 'serverless-auth',
    title: 'Serverless Auth & Workflow',
    description: 'Cognito auth, API Gateway + Lambda for CRUD, SNS for notifications, Step Functions for orchestration, CloudWatch monitoring.',
    complexity: 'medium',
    comps: [
      { type: 'text', serviceId: null, name: 'Users', category: null, icon: null, x: 30, y: 180 },
      { type: 'service', serviceId: 'cognito', name: 'Cognito', category: 'Security & Identity', icon: '👤', x: 200, y: 80 },
      { type: 'service', serviceId: 'apigw', name: 'API Gateway', category: 'Networking & CDN', icon: '🚪', x: 200, y: 210 },
      { type: 'service', serviceId: 'lambda', name: 'Lambda', category: 'Compute', icon: 'λ', x: 420, y: 200 },
      { type: 'service', serviceId: 'dynamodb', name: 'DynamoDB', category: 'Database', icon: '⚡', x: 620, y: 190 },
      { type: 'service', serviceId: 'sns', name: 'SNS', category: 'Integration', icon: '📢', x: 620, y: 300 },
      { type: 'service', serviceId: 'lambda', name: 'Email Svc', category: 'Compute', icon: 'λ', x: 820, y: 290 },
      { type: 'service', serviceId: 'stepfunctions', name: 'Step Functions', category: 'Integration', icon: '🔀', x: 620, y: 100 },
      { type: 'service', serviceId: 'cloudwatch', name: 'CloudWatch', category: 'Management', icon: '📈', x: 200, y: 360 },
    ],
    conns: [
      { srcIdx: 0, srcPort: 'e', tgtIdx: 1, tgtPort: 'w' },
      { srcIdx: 0, srcPort: 'e', tgtIdx: 2, tgtPort: 'w' },
      { srcIdx: 2, srcPort: 'e', tgtIdx: 3, tgtPort: 'w' },
      { srcIdx: 1, srcPort: 's', tgtIdx: 3, tgtPort: 'n' },
      { srcIdx: 3, srcPort: 'e', tgtIdx: 4, tgtPort: 'w' },
      { srcIdx: 3, srcPort: 's', tgtIdx: 5, tgtPort: 'w', style: 'async' },
      { srcIdx: 5, srcPort: 'e', tgtIdx: 6, tgtPort: 'w' },
      { srcIdx: 3, srcPort: 'n', tgtIdx: 7, tgtPort: 's', style: 'async' },
      { srcIdx: 5, srcPort: 's', tgtIdx: 8, tgtPort: 'e', style: 'async' },
    ],
  },
];

export function getSamples(): SampleDef[] {
  return samples;
}

export function loadSample(sample: SampleDef): void {
  if (state.components.length > 0) {
    clearAll();
  }

  const ids: string[] = [];

  for (const c of sample.comps) {
    const comp = addComponent({ type: c.type, serviceId: c.serviceId, name: c.name, category: c.category, icon: c.icon, x: c.x, y: c.y });
    ids.push(comp.id);
  }

  for (const conn of sample.conns) {
    const srcId = ids[conn.srcIdx];
    const tgtId = ids[conn.tgtIdx];
    if (!srcId || !tgtId) continue;

    completeConnection(srcId, conn.srcPort, tgtId, conn.tgtPort);

    if (conn.style === 'async') {
      const lastConn = state.connections[state.connections.length - 1];
      if (lastConn) {
        lastConn.style = 'async';
        const path = document.getElementById(`conn_${lastConn.id}`);
        if (path) path.classList.add('dashed');
      }
    }
  }

  renderAllConnections();
}
