import express from 'express';
import cors from 'cors';
import { errorHandler } from './middleware/error.js';
import { authRouter } from './routes/auth.js';
import { publicRouter } from './routes/public.js';
import { appsRouter } from './routes/apps.js';
import { releasesRouter } from './routes/releases.js';
import { publishRouter } from './routes/publish.js';
import { statsRouter } from './routes/stats.js';
import { catalogRouter } from './routes/catalog.js';

export const app = express();

app.use(cors());
app.use(express.json());

app.get('/api/health', (req, res) => res.json({ ok: true }));

app.use('/api/auth', authRouter);
app.use('/api/publish', publishRouter);
app.use('/api/stats', statsRouter);
app.use('/api/catalog', catalogRouter);

// /api/apps 에 세 라우터를 순서대로 마운트.
// 앱용(publicRouter)을 먼저 두어 latest/download가 우선 매칭되게 한다.
// 각 라우트가 자체 인증 미들웨어를 가지므로 경로 공유로 인한 누수는 없다.
app.use('/api/apps', publicRouter);
app.use('/api/apps', appsRouter);
app.use('/api/apps', releasesRouter);

app.use(errorHandler);
