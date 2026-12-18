#!/bin/bash
# Sao lưu data.db lên Google Drive mỗi ngày (chạy bằng cron của root).
# Cài: sudo cp deploy/backup.sh /usr/local/bin/qldb-backup && sudo chmod 755 /usr/local/bin/qldb-backup
set -euo pipefail

DB=/home/ubuntu/apps/quan-ly-dashboard/data/data.db
LOCAL_DIR=/var/backups/quan-ly-dashboard   # bản sao trên VPS
REMOTE=gdrive:quan-ly-dashboard-backup     # thư mục trên Google Drive
KEEP_LOCAL_DAYS=14
KEEP_REMOTE_DAYS=90

mkdir -p "$LOCAL_DIR" && chmod 700 "$LOCAL_DIR"
FILE="$LOCAL_DIR/data-$(date +%Y-%m-%d_%H%M).db"

# .backup của sqlite chụp bản nhất quán kể cả khi app đang ghi
sqlite3 "$DB" ".backup '$FILE'"
[ "$(sqlite3 "$FILE" 'pragma integrity_check')" = "ok" ] || { echo "Bản sao lỗi: $FILE" >&2; exit 1; }
gzip -9 "$FILE"

rclone copy "$FILE.gz" "$REMOTE"
find "$LOCAL_DIR" -name 'data-*.db.gz' -mtime +$KEEP_LOCAL_DAYS -delete
rclone delete "$REMOTE" --min-age ${KEEP_REMOTE_DAYS}d --include 'data-*.db.gz'

echo "$(date '+%F %T') OK $(basename "$FILE").gz"
