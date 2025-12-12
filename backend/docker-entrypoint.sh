#!/bin/sh
set -e

echo "Waiting for PostgreSQL..."
until nc -z postgres 5432; do
  sleep 1
done
echo "PostgreSQL is ready!"

echo "Running Prisma migrations..."
npx prisma migrate deploy

echo "Starting application..."
exec "$@"


