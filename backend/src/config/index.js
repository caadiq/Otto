import 'dotenv/config';

function required(name) {
  const v = process.env[name];
  if (!v) console.warn(`[config] 경고: 환경변수 ${name} 미설정`);
  return v;
}

export const config = {
  port: parseInt(process.env.PORT || '3000', 10),
  nodeEnv: process.env.NODE_ENV || 'development',
  publicBaseUrl: process.env.PUBLIC_BASE_URL || 'http://localhost:3000',

  db: {
    name: process.env.DB_NAME || 'otto',
    user: process.env.DB_USER || 'otto',
    password: process.env.DB_PASSWORD || '',
    host: process.env.DB_HOST || 'mariadb',
    port: parseInt(process.env.DB_PORT || '3306', 10),
  },

  auth: {
    jwtSecret: required('JWT_SECRET') || 'dev-insecure-secret',
    jwtExpiresIn: '7d',
    adminUser: process.env.ADMIN_USER || 'admin',
    adminPasswordHash: required('ADMIN_PASSWORD_HASH') || '',
    appApiKey: required('APP_API_KEY') || '',
    publishToken: required('PUBLISH_TOKEN') || '',
  },

  s3: {
    endpoint: process.env.S3_ENDPOINT,
    publicUrl: process.env.S3_PUBLIC_URL,
    accessKey: process.env.S3_ACCESS_KEY,
    secretKey: process.env.S3_SECRET_KEY,
    bucket: process.env.S3_BUCKET || 'otto',
  },
};
