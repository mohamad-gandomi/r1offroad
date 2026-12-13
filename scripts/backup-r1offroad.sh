#!/usr/bin/env bash
set -euo pipefail

# Daily backup script for r1offroad (PostgreSQL + uploads + .env files)
# Uploads to Google Drive via rclone with minute-level retry/backoff
# and keeps only the newest KEEP_COUNT backups after upload succeeds.

APP_DIR="${APP_DIR:-/opt/r1offroad}"
PCC_DIR="${PCC_DIR:-$APP_DIR/pcc}"
ENV_FILE="${ENV_FILE:-$PCC_DIR/.env}"
LOCAL_BACKUP_DIR="${LOCAL_BACKUP_DIR:-/var/backups/r1offroad}"
RCLONE_REMOTE="${RCLONE_REMOTE:-gdrive:Backup/r1offroad}"
KEEP_COUNT="${KEEP_COUNT:-4}"
LOCAL_KEEP_COUNT="${LOCAL_KEEP_COUNT:-2}"

# Stagger startup across servers to avoid simultaneous Google Drive API bursts
BACKUP_JITTER_MAX="${BACKUP_JITTER_MAX:-90}"

# Minute-level outer retry around rclone for Google Drive 403 RATE_LIMIT_EXCEEDED
RCLONE_MAX_ATTEMPTS="${RCLONE_MAX_ATTEMPTS:-10}"
RCLONE_RETRY_SLEEP_SECONDS="${RCLONE_RETRY_SLEEP_SECONDS:-65}"
RCLONE_FLAGS=(
  --retries 5
  --low-level-retries 10
  --retries-sleep 15s
  --drive-pacer-min-sleep 100ms
)

TIMESTAMP="$(date +%Y-%m-%d_%H-%M-%S)"
ARCHIVE_NAME="r1offroad-backup-${TIMESTAMP}.tar.gz"
WORK_DIR="$(mktemp -d)"

cleanup() {
  rm -rf "$WORK_DIR"
}
trap cleanup EXIT

umask 077

rclone_retry() {
  local attempt=1
  while true; do
    if rclone "$@" "${RCLONE_FLAGS[@]}"; then
      return 0
    fi
    local rc=$?
    if (( attempt >= RCLONE_MAX_ATTEMPTS )); then
      echo "[$(date -Iseconds)] ERROR: rclone $* failed after $attempt attempts (exit $rc)" >&2
      return "$rc"
    fi
    echo "[$(date -Iseconds)] WARN: rclone $* failed (attempt $attempt/$RCLONE_MAX_ATTEMPTS, exit $rc); retrying in ${RCLONE_RETRY_SLEEP_SECONDS}s..." >&2
    sleep "$RCLONE_RETRY_SLEEP_SECONDS"
    ((attempt++))
  done
}

if [[ ! -f "$ENV_FILE" ]]; then
  echo "[$(date -Iseconds)] ERROR: Env file not found at $ENV_FILE" >&2
  exit 1
fi

if ! command -v pg_dump >/dev/null 2>&1; then
  echo "[$(date -Iseconds)] ERROR: pg_dump is not installed" >&2
  exit 1
fi

if ! command -v rclone >/dev/null 2>&1; then
  echo "[$(date -Iseconds)] ERROR: rclone is not installed" >&2
  exit 1
fi

# Extract DATABASE_URL from .env without executing arbitrary shell code
DATABASE_URL="$(grep -E '^DATABASE_URL=' "$ENV_FILE" | head -n1 | cut -d'=' -f2- | sed -e 's/^"//' -e 's/"$//' -e "s/^'//" -e "s/'$//")"
if [[ -z "$DATABASE_URL" ]]; then
  echo "[$(date -Iseconds)] ERROR: DATABASE_URL is empty or missing in $ENV_FILE" >&2
  exit 1
fi

# Strip Prisma-specific ?schema=... query parameter because pg_dump rejects it
PG_URL="$(echo "$DATABASE_URL" | sed -E 's/([?&])schema=[^&]*(&|$)/\1/; s/[?&]$//')"

if (( BACKUP_JITTER_MAX > 0 )); then
  JITTER_SECONDS=$(( RANDOM % BACKUP_JITTER_MAX ))
  if (( JITTER_SECONDS > 0 )); then
    echo "[$(date -Iseconds)] Sleeping ${JITTER_SECONDS}s startup jitter..."
    sleep "$JITTER_SECONDS"
  fi
fi

echo "[$(date -Iseconds)] Starting backup: $ARCHIVE_NAME"

# 1. Dump PostgreSQL database
pg_dump "$PG_URL" --no-owner --no-acl | gzip > "$WORK_DIR/database.sql.gz"

# 2. Collect uploads and env files
mkdir -p "$WORK_DIR/files"

if [[ -d "$PCC_DIR/uploads" ]]; then
  cp -a "$PCC_DIR/uploads" "$WORK_DIR/files/uploads"
fi

mkdir -p "$WORK_DIR/files/env"
cp -a "$ENV_FILE" "$WORK_DIR/files/env/pcc.env"
[[ -f "$PCC_DIR/frontend/.env" ]] && cp -a "$PCC_DIR/frontend/.env" "$WORK_DIR/files/env/admin.env"
[[ -f "$APP_DIR/frontend/.env" ]] && cp -a "$APP_DIR/frontend/.env" "$WORK_DIR/files/env/frontend.env"

# 3. Create final compressed archive
mkdir -p "$LOCAL_BACKUP_DIR"
ARCHIVE_PATH="$LOCAL_BACKUP_DIR/$ARCHIVE_NAME"
tar -czf "$ARCHIVE_PATH" -C "$WORK_DIR" database.sql.gz files

echo "[$(date -Iseconds)] Local archive created: $ARCHIVE_PATH ($(du -h "$ARCHIVE_PATH" | cut -f1))"

# 4. Upload to Google Drive (creates Backup/r1offroad automatically if missing)
#    If upload fails after all retries, script exits here and keeps all existing backups intact.
rclone_retry mkdir "$RCLONE_REMOTE"
rclone_retry copy "$ARCHIVE_PATH" "$RCLONE_REMOTE"
echo "[$(date -Iseconds)] Uploaded to $RCLONE_REMOTE/$ARCHIVE_NAME"

# 5. Enforce retention on Google Drive ONLY after successful upload
mapfile -t REMOTE_FILES < <(
  rclone_retry lsf "$RCLONE_REMOTE" --files-only --include "r1offroad-backup-*.tar.gz" | sort -r
)
if (( ${#REMOTE_FILES[@]} > KEEP_COUNT )); then
  for old_file in "${REMOTE_FILES[@]:$KEEP_COUNT}"; do
    echo "[$(date -Iseconds)] Deleting old remote backup: $old_file"
    rclone_retry deletefile "$RCLONE_REMOTE/$old_file"
  done
fi

# 6. Enforce retention locally ONLY after successful upload
mapfile -t LOCAL_FILES < <(
  find "$LOCAL_BACKUP_DIR" -maxdepth 1 -type f -name "r1offroad-backup-*.tar.gz" -printf "%f\n" | sort -r
)
if (( ${#LOCAL_FILES[@]} > LOCAL_KEEP_COUNT )); then
  for old_local in "${LOCAL_FILES[@]:$LOCAL_KEEP_COUNT}"; do
    echo "[$(date -Iseconds)] Deleting old local backup: $old_local"
    rm -f "$LOCAL_BACKUP_DIR/$old_local"
  done
fi

echo "[$(date -Iseconds)] Backup completed successfully."
