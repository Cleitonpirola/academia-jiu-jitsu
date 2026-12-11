import type { Request, Response } from 'express';
import { HttpError } from '../../http-error.js';
import { exigirArquivos, isArquivo, referenciaArquivo, VIDEO_BUCKET, limparArquivo, type Arquivos, type UploadVideo } from '../arquivos/storage.js';
import { exigirVideosDrive, idDoVideoDrive, normalizarLinkDrive, type VideosDrive } from './drive.js';
import { reproduzirDrive } from './reproducao-drive.js';

export function normalizarVideo(value: string) {
  let url: URL;
  try { url = new URL(value); } catch { throw new Error('Informe um link válido do Google Drive, YouTube ou Vimeo.'); }
  if (url.protocol !== 'https:' || url.username || url.password || url.port) throw new Error('Use um link HTTPS do Google Drive, YouTube ou Vimeo.');
  const drive = normalizarLinkDrive(url);
  if (drive) return drive;
  const host = url.hostname.replace(/^www\./, '');
  let id: string | null = null;
  if (host === 'youtu.be') id = url.pathname.slice(1);
  if (host === 'youtube.com' || host === 'm.youtube.com') id = url.pathname === '/watch' ? url.searchParams.get('v') : /^\/(?:shorts|embed)\/([^/]+)$/.exec(url.pathname)?.[1] ?? null;
  if (id && /^[a-zA-Z0-9_-]{11}$/.test(id)) return 'https://www.youtube.com/watch?v=' + id;
  if (host === 'vimeo.com' && /^\/\d+(?:\/[a-f0-9]+)?$/.test(url.pathname)) return 'https://vimeo.com' + url.pathname;
  throw new Error('Informe o link de um vídeo do Google Drive, YouTube ou Vimeo.');
}

export interface ContextoVideo { usuarioId: string; comprovante?: string; anterior?: string }
export interface PlayerVideo { url: string; player?: 'interno' }
// Implementado somente no servidor. Metadados, pagamento e autorização não pertencem ao provedor.
export interface ProvedorVideo {
  aceita(referencia: string): boolean;
  normalizar(referencia: string): string;
  referenciaExclusiva?: boolean;
  validar(referencia: string, contexto: ContextoVideo): Promise<void>;
  player(referencia: string, rotaInterna: string): Promise<PlayerVideo>;
  reproduzir?(referencia: string, req: Request, res: Response): Promise<void>;
  remover?(referencia: string): Promise<void>;
}

export class BibliotecaVideos {
  constructor(private provedores: readonly ProvedorVideo[], private upload?: (usuarioId: string, tamanho: number) => Promise<UploadVideo>) {}
  private fonte(ref: string) {
    const fonte = this.provedores.find(p => p.aceita(ref));
    if (!fonte) throw new HttpError(400, 'Origem de vídeo não suportada.');
    return fonte;
  }
  normalizar(ref: string) {
    try { return this.fonte(ref).normalizar(ref); }
    catch (error) { throw new HttpError(400, (error as Error).message); }
  }
  exclusiva(ref: string) { return Boolean(this.fonte(ref).referenciaExclusiva); }
  validar(ref: string, contexto: ContextoVideo) { return this.fonte(ref).validar(ref, contexto); }
  player(ref: string, rota: string) { return this.fonte(ref).player(ref, rota); }
  async reproduzir(ref: string, req: Request, res: Response) {
    const fonte = this.fonte(ref);
    if (!fonte.reproduzir) throw new HttpError(404, 'Este vídeo não está disponível no player do Tatame.');
    await fonte.reproduzir(ref, req, res);
  }
  async remover(ref: string) {
    try { await this.fonte(ref).remover?.(ref); }
    catch { console.warn('Não foi possível remover um vídeo substituído. Conferir o armazenamento.'); }
  }
  prepararUpload(usuarioId: string, tamanho: number) {
    if (!this.upload) throw new HttpError(503, 'O armazenamento de vídeos ainda não foi configurado pela academia.');
    return this.upload(usuarioId, tamanho);
  }
}

export function configurarBibliotecaVideos(arquivos?: Arquivos, drive?: VideosDrive) {
  return new BibliotecaVideos([
    {
      aceita: isArquivo,
      normalizar(ref) { if (referenciaArquivo(ref).bucket !== VIDEO_BUCKET) throw new HttpError(400, 'Arquivo de vídeo inválido.'); return ref; },
      referenciaExclusiva: true,
      async validar(ref, ctx) { if (ref !== ctx.anterior) await exigirArquivos(arquivos).confirmarVideo(ref, ctx.comprovante ?? '', ctx.usuarioId); },
      async player(ref) { return { url: await exigirArquivos(arquivos).assinarVideo(ref) }; },
      remover: ref => limparArquivo(arquivos, ref),
    },
    {
      aceita: ref => Boolean(idDoVideoDrive(ref)),
      normalizar: ref => ref,
      async validar(ref) { await exigirVideosDrive(drive).verificarArquivo(idDoVideoDrive(ref)!); },
      async player(_ref, rota) { exigirVideosDrive(drive); return { url: rota, player: 'interno' }; },
      reproduzir: (ref, req, res) => reproduzirDrive(req, res, exigirVideosDrive(drive), idDoVideoDrive(ref)!),
    },
    {
      aceita: ref => ref.startsWith('https://'),
      normalizar: normalizarVideo,
      async validar() {},
      async player(ref) { return { url: normalizarVideo(ref) }; },
    },
  ], arquivos ? (usuarioId, tamanho) => arquivos.prepararVideo(usuarioId, tamanho) : undefined);
}
