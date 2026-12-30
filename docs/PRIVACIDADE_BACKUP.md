# Privacidade — Tatame Backups

Este aviso descreve somente a integração de backup do Tatame.

O Tatame Backups é uma integração utilizada pela administração do Tatame para guardar e recuperar cópias de segurança do banco de dados da academia no Google Drive da conta autorizada.

## Acesso ao Google Drive

A integração solicita a permissão `drive.file`, limitada aos arquivos utilizados com essa conexão. Essa permissão não concede acesso geral aos documentos existentes no Drive, ao Gmail ou ao Google Fotos.

## Dados e finalidade

As cópias podem conter os dados registrados no Tatame, como cadastros de alunos, presenças, graduações e mensalidades. A integração utiliza esses arquivos para cópia de segurança, conferência de integridade e recuperação do sistema.

## Proteção e armazenamento

O conteúdo dos arquivos é criptografado antes do envio ao Google Drive. As chaves de recuperação ficam fora da pasta de backups. A integração não publica nem compartilha os arquivos por link público. O Google Drive fornece o armazenamento conforme suas próprias condições de serviço.

## Retenção

A rotina local mantém aproximadamente 14 dias de cópias na VPS. Nesta etapa, as cópias do Drive são cumulativas, sem exclusão automática. A administração deve definir e revisar o prazo de conservação antes de habilitar uma política de limpeza.

## Revogação e contato

O responsável pela conta pode revogar a autorização em [Conexões da Conta do Google](https://myaccount.google.com/connections). Isso interrompe o acesso da integração; não apaga automaticamente as cópias já armazenadas.

Dúvidas e solicitações sobre essa integração podem ser encaminhadas para **gestaotatame@gmail.com**.
