import { Server as HttpServer } from 'http';
import { WebSocketServer, WebSocket } from 'ws';
import { prospectBySegmentStream } from '../domain/use-cases/search/prospectBySegmentStream.usecase';
import { logger } from './logger';

export const setupWebSocket = (server: HttpServer) => {
  const wss = new WebSocketServer({ server, path: '/ws/search' });

  wss.on('connection', (ws: WebSocket) => {
    logger.info('WebSocket client connected');

    let processing = false;

    ws.on('message', async (raw: Buffer) => {
      if (processing) {
        ws.send(JSON.stringify({ type: 'error', message: 'Busca já em andamento' }));
        return;
      }

      processing = true;

      try {
        const { segment, city } = JSON.parse(raw.toString());

        if (!segment || !city) {
          ws.send(JSON.stringify({ type: 'error', message: 'Segmento e cidade são obrigatórios' }));
          processing = false;
          return;
        }

        await prospectBySegmentStream({ segment, city }, (event) => {
          if (ws.readyState === WebSocket.OPEN) {
            ws.send(JSON.stringify(event));
          }
        });
      } catch (error: any) {
        logger.error({ err: error }, 'Erro durante prospecção WebSocket');
        if (ws.readyState === WebSocket.OPEN) {
          ws.send(JSON.stringify({ type: 'error', message: error.message || 'Erro interno' }));
        }
      } finally {
        processing = false;
      }
    });

    ws.on('close', () => {
      logger.info('WebSocket client disconnected');
    });
  });

  logger.info('WebSocket server configured on /ws/search');
};
