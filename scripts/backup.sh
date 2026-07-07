#!/bin/bash
# Daily SQLite backup — run via cron:
# 0 3 * * * /path/to/budgetnest/scripts/backup.sh

BACKUP_DIR="${BACKUP_DIR:-./backups}"
DB_PATH="${DB_PATH:-./data/budgetnest.db}"
KEEP_DAYS=7

mkdir -p "$BACKUP_DIR"

TIMESTAMP=$(date +%Y%m%d_%H%M%S)
BACKUP_FILE="$BACKUP_DIR/budgetnest-$TIMESTAMP.db"

sqlite3 "$DB_PATH" ".backup '$BACKUP_FILE'"
chmod 600 "$BACKUP_FILE"

# Remove backups older than $KEEP_DAYS days
find "$BACKUP_DIR" -name "budgetnest-*.db" -mtime +$KEEP_DAYS -delete

echo "Backup complete: $BACKUP_FILE"
