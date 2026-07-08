#!/bin/bash
# Daily encrypted SQLite backup — run via cron:
# 0 3 * * * /path/to/budgetnest/scripts/backup.sh
#
# To restore:
#   openssl enc -aes-256-cbc -d -pbkdf2 -in backup.db.enc -out restored.db
#   (enter the BACKUP_ENCRYPTION_KEY when prompted)

set -euo pipefail

BACKUP_DIR="${BACKUP_DIR:-./backups}"
DB_PATH="${DB_PATH:-./data/budgetnest.db}"
BACKUP_KEY="${BACKUP_ENCRYPTION_KEY:?BACKUP_ENCRYPTION_KEY env var is required}"
KEEP_DAYS=7

mkdir -p "$BACKUP_DIR"

TIMESTAMP=$(date +%Y%m%d_%H%M%S)
TEMP_FILE=$(mktemp)
BACKUP_FILE="$BACKUP_DIR/budgetnest-$TIMESTAMP.db.enc"

# Atomic SQLite backup to temp file
sqlite3 "$DB_PATH" ".backup '$TEMP_FILE'"

# Encrypt with AES-256-CBC using PBKDF2 key derivation
openssl enc -aes-256-cbc -pbkdf2 -salt -in "$TEMP_FILE" -out "$BACKUP_FILE" -pass "pass:$BACKUP_KEY"

# Clean up plaintext temp file
rm -f "$TEMP_FILE"
chmod 600 "$BACKUP_FILE"

# Remove old encrypted backups
find "$BACKUP_DIR" -name "budgetnest-*.db.enc" -mtime +$KEEP_DAYS -delete

echo "Encrypted backup complete: $BACKUP_FILE"
