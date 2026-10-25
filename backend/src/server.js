import { assertEnv, env } from './config/env.js';
import { createApp } from './app.js';

assertEnv();

const app = createApp();

app.listen(env.port, () => {
  console.log(`BioCali backend escuchando en http://localhost:${env.port}/api`);
});
