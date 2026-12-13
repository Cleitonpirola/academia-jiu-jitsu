import express, {type Express, type RequestHandler} from 'express';

export function servirFrontend(app: Express, pasta: string) {
  const enviarIndex: RequestHandler = (_req, res) => {
    res.sendFile('index.html', {root: pasta, headers: {'Cache-Control': 'no-store'}});
  };

  app.get(['/', '/index.html'], enviarIndex);
  app.use(express.static(pasta, {index: false}));
  app.get('/{*path}', enviarIndex);
}
