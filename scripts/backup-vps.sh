#!/usr/bin/env bash
set -euo pipefail
umask 077

project=${1:?Informe o nome exato do projeto Docker Compose do Tatame}
[[ $project =~ ^[a-z0-9][a-z0-9_-]*$ ]] || exit 2
directory=/var/lib/tatame-backup
image=postgres:17-bookworm
install -d -m 0700 "$directory"
exec 9>"$directory/backup.lock"
flock -n 9 || { echo 'Já existe um backup em execução.' >&2; exit 1; }

containers=$(docker ps --quiet --filter "label=com.docker.compose.project=$project" --filter label=com.docker.compose.service=tatame)
[[ $containers =~ ^[a-f0-9]{12,64}$ ]] || { echo 'Esperado exatamente um contêiner Tatame em execução.' >&2; exit 1; }
temp=$(mktemp -d "$directory/.incompleto.XXXXXXXX")
trap 'rm -f -- "$temp/cert.crt" "$temp/database.dump"; rmdir -- "$temp"' EXIT
docker cp "$containers:/app/apps/api/certs/supabase-root.crt" "$temp/cert.crt"
chmod 600 "$temp/cert.crt"

# A conexão passa pelo stdin do cliente. Nunca entra no comando, no journal ou em arquivo.
if ! docker exec "$containers" node -e '
  try {
    const url = new URL(process.env.DATABASE_URL);
    const campos = [url.hostname, url.port || "5432", decodeURIComponent(url.pathname.slice(1)),
      decodeURIComponent(url.username), decodeURIComponent(url.password)];
    if (!["postgres:", "postgresql:"].includes(url.protocol) || campos[1] !== "5432" ||
        campos.some(c => !c || /[\r\n\0]/.test(c))) process.exit(1);
    process.stdout.write(campos.join("\n") + "\n");
  } catch { process.exit(1); }
' | docker run --rm -i --user 0:0 --cap-drop ALL --security-opt no-new-privileges --mount "type=bind,src=$temp/cert.crt,dst=/tmp/tatame-ca.crt,readonly" "$image" bash -ec '
  for item in PGHOST PGPORT PGDATABASE PGUSER PGPASSWORD; do IFS= read -r "$item"; export "$item"; done
  export PGSSLMODE=verify-full PGSSLROOTCERT=/tmp/tatame-ca.crt PGCONNECT_TIMEOUT=20
  exec pg_dump --no-password --format=custom --schema=public --lock-wait-timeout=15000
' >"$temp/database.dump"; then
  echo 'Falha ao gerar o backup do PostgreSQL. Confira o cliente, a conexão e o certificado.' >&2
  exit 1
fi

# Lê e descompacta o arquivo inteiro antes de substituir a cópia diária.
docker run --rm --network none --user 0:0 --cap-drop ALL --security-opt no-new-privileges \
  --mount "type=bind,src=$temp/database.dump,dst=/tmp/tatame.dump,readonly" "$image" \
  bash -ec 'pg_restore --list /tmp/tatame.dump | grep -F "TABLE DATA public Aluno " >/dev/null; pg_restore --file=/dev/null /tmp/tatame.dump'
archive="$directory/tatame-$(TZ=America/Sao_Paulo date +%F).dump"
mv -f -- "$temp/database.dump" "$archive"
find "$directory" -maxdepth 1 -type f -name 'tatame-[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9].dump' -mtime +13 -delete
printf 'Backup do Tatame validado em %s (%s bytes).\n' "$archive" "$(stat -c %s "$archive")"
