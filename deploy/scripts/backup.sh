#!/usr/bin/env bash
set -euo pipefail
BACKUP_DIR="/root/lek-backups/files"
STAMP="$(date +%Y-%m-%d_%H%M)"
KEEP_DAYS=14
mkdir -p "$BACKUP_DIR"

# --- Før du kjører første gang: bekreft navnene under ---
# docker ps          -> finn DB-container-navn
# docker volume ls   -> finn storage-volum-navn
DB_CONTAINER="supabase-db"
STORAGE_VOLUME="supabase_storage-data"

# 1) Database: prod + staging
for DB in postgres postgres_staging; do
  docker exec "$DB_CONTAINER" pg_dump -U postgres -d "$DB" --no-owner \
    | gzip > "$BACKUP_DIR/db_${DB}_${STAMP}.sql.gz"
done

# 2) Bilder
docker run --rm \
  -v "${STORAGE_VOLUME}:/data:ro" \
  -v "$BACKUP_DIR:/backup" \
  alpine tar czf "/backup/storage_${STAMP}.tar.gz" -C /data .

find "$BACKUP_DIR" -type f -mtime +"$KEEP_DAYS" -delete
echo "Backup OK: $STAMP"
