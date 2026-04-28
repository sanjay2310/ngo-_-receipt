#!/bin/bash
# Daily SQLite backup — add to crontab:
#   0 2 * * * /home/rg/Desktop/ngo-recipt/scripts/backup-db.sh

APP_DIR="/home/rg/Desktop/ngo-recipt"
BACKUP_DIR="$APP_DIR/backups"
DB_FILE="$APP_DIR/data/ngo.db"
DATE=$(date +%Y-%m-%d_%H-%M)
KEEP_DAYS=30

mkdir -p "$BACKUP_DIR"

# SQLite online backup (safe while app is running)
sqlite3 "$DB_FILE" ".backup '$BACKUP_DIR/ngo_$DATE.db'"

# Remove backups older than KEEP_DAYS
find "$BACKUP_DIR" -name "*.db" -mtime +$KEEP_DAYS -delete

echo "Backup done: $BACKUP_DIR/ngo_$DATE.db"
