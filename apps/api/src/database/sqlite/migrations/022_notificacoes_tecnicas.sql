CREATE TABLE NotificacaoTecnica (
 videoId TEXT PRIMARY KEY REFERENCES VideoTecnica(id) ON DELETE CASCADE,
 autorId TEXT NOT NULL REFERENCES Usuario(id) ON DELETE RESTRICT,
 criadoEm TEXT NOT NULL,
 processadoEm TEXT
);
CREATE INDEX NotificacaoTecnica_pendentes_idx ON NotificacaoTecnica(videoId) WHERE processadoEm IS NULL;
