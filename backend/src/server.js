import { assertEnv, env } from './config/env.js';
import { createApp } from './app.js';
import { logAiStartup } from './services/ai/aiStartup.js';

assertEnv();

const app = createApp();

app.listen(env.port, () => {
  console.log(`Mi Pequeña Bitácora backend escuchando en http://localhost:${env.port}/api`);
  logAiStartup();
});
