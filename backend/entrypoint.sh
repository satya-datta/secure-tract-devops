#!/bin/sh
set -e

echo "[SecureTrack Backend] Generating Prisma client..."
npx prisma generate

if [ -d "prisma/migrations" ] && [ "$(ls -A prisma/migrations 2>/dev/null)" ]; then
  echo "[SecureTrack Backend] Applying Prisma migrations..."
  npx prisma migrate deploy
else
  echo "[SecureTrack Backend] No migration files found yet; pushing schema to PostgreSQL..."
  npx prisma db push
fi

exec "$@"

