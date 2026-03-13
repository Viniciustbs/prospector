import http from 'http';
import { app } from '../src/app';
import { config } from '../src/configs/config';
import { logger } from '../src/infra/logger';
import { setupWebSocket } from '../src/infra/websocket';

const server = http.createServer(app);
setupWebSocket(server);

server.listen(config.port, () => {
  logger.info(`Server running at http://0.0.0.0:${config.port}`);
});
