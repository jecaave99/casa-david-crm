#!/bin/sh
set -e
cd /var/www/html

[ -f .env ] || cp .env.example .env
composer install --no-interaction
grep -q '^APP_KEY=.\+' .env || php artisan key:generate

COUNT=$(php artisan tinker --execute="echo Schema::hasTable('fundacion') ? DB::table('fundacion')->count() : 0;" | tail -n 1)
if [ "$COUNT" = "0" ]; then
  php artisan migrate:fresh --seed --seeder=CasaDavidSeeder --force
else
  php artisan migrate --force
fi

php artisan serve --host=0.0.0.0 --port=8080
