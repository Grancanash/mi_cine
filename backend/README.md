# Mi Cine — Backend (Django 6 + DRF)

Guía de arranque en local. El backend expone la API bajo `/api/` y el panel de administración en `/admin/`.

## Requisitos

- Python 3.12 o superior (probado con 3.14.4).
- MySQL 8.x local para replicar producción, que corre MariaDB 11.8 con el mismo motor de Django (`django.db.backends.mysql`).
- Para compilar `mysqlclient`: `python3-dev` (o `python3.14-dev`), `default-libmysqlclient-dev`, `build-essential` y `pkg-config`.
- Alternativa sin servidor: SQLite local (ver más abajo).

## Crear el entorno virtual

En máquinas con `python3-venv` y `ensurepip` disponibles:

```sh
cd backend
python3 -m venv .venv
source .venv/bin/activate
python -m pip install --upgrade pip
pip install -r requirements.txt
```

Si `ensurepip` no está disponible (por ejemplo, sin el paquete `python3.X-venv` en el sistema), se puede crear el entorno sin pip y arrancarlo con `get-pip.py`:

```sh
cd backend
python3 -m venv --without-pip .venv
curl -fsSL https://bootstrap.pypa.io/get-pip.py -o /tmp/get-pip.py
.venv/bin/python /tmp/get-pip.py
.venv/bin/python -m pip install \
  "Django==6.0.2" "djangorestframework==3.16.1" "django-cors-headers==4.9.0" \
  "python-dotenv==1.2.2" "requests==2.32.5" "django-browser-reload==1.21.0" \
  "deep-translator==1.11.4" "korean_romanizer==0.28.0" "pypinyin==0.55.0" "pykakasi==2.3.0" \
  "mysqlclient==2.2.8"
```

Ese subconjunto cubre todo lo que importa el código en tiempo de ejecución. `mysqlclient` se compila contra las cabeceras del sistema y no publica ruedas binarias para Python 3.14.

## Variables de entorno

Copia el ejemplo y ajústalo:

```sh
cp .env.example .env
```

Valores clave para desarrollo local:

- `DJANGO_DEBUG=True`. Es obligatorio: la detección automática de `settings.py` solo reconoce el hostname `PC-ASH`, así que en cualquier otro equipo `DEBUG` quedaría en `False` y las cookies `Secure` romperían el login por HTTP.
- `PRODUCTION_DOMAIN=` vacío.
- Base de datos MySQL local (recomendado para trabajar con datos reales):

  ```env
  DB_ENGINE=django.db.backends.mysql
  DB_NAME=mi_cine
  DB_USER=micine
  DB_PASSWORD=...
  DB_HOST=127.0.0.1
  DB_PORT=3306
  ```

- Alternativa SQLite (sin servidor):

  ```env
  DB_ENGINE=django.db.backends.sqlite3
  DB_NAME=/ruta/absoluta/a/backend/db.sqlite3
  ```

- `TMDB_ACCESS_TOKEN` puede dejarse sin definir para usar el token de respaldo de `mi_cine/settings.py`.

El archivo `.env` está ignorado por git y nunca debe versionarse.

## Base de datos

Producción corre **MariaDB 11.8** en el VPS, que Django atiende con el motor `django.db.backends.mysql`. En local se puede usar MySQL 8.x con el mismo motor o SQLite como alternativa.

### MySQL local

Instalación, base y usuario:

```sh
sudo apt install mysql-server mysql-client default-libmysqlclient-dev build-essential pkg-config python3-dev
sudo mysql -e "CREATE DATABASE IF NOT EXISTS mi_cine CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci; CREATE USER IF NOT EXISTS 'micine'@'localhost' IDENTIFIED BY 'CONTRASENA'; GRANT ALL PRIVILEGES ON mi_cine.* TO 'micine'@'localhost'; FLUSH PRIVILEGES;"
```

### Importar un volcado de producción

En el VPS:

```sh
cd /var/www/mi_cine/backend
source venv/bin/activate
mysqldump --default-character-set=utf8mb4 --single-transaction --quick \
  --no-tablespaces --skip-routines --skip-triggers \
  -u usuario -p mi_cine | gzip > /tmp/mi_cine_$(date +%F).sql.gz
```

En local:

```sh
scp usuario@IP_DEL_VPS:/tmp/mi_cine_*.sql.gz /tmp/
gunzip -c /tmp/mi_cine_*.sql.gz | mysql -u micine -p --default-character-set=utf8mb4 mi_cine
python manage.py migrate
```

El volcado de MariaDB usa `utf8mb4_unicode_ci`, colación que MySQL 8.4 también admite. Los usuarios y sus contraseñas se conservan, así que se puede iniciar sesión con las credenciales reales.

### SQLite (alternativa sin servidor)

No requiere servicio externo. El archivo `db.sqlite3` está ignorado por git. Para usar SQLite, ajusta `DB_ENGINE` y `DB_NAME` en `.env` como se indica arriba.

## Migraciones y usuario

```sh
source .venv/bin/activate
python manage.py migrate
python manage.py createsuperuser
```

## Arrancar

```sh
cd backend
source .venv/bin/activate
python manage.py runserver 0.0.0.0:8000
```

Sin activar el entorno también vale invocar el intérprete directamente:

```sh
cd backend
.venv/bin/python manage.py runserver 0.0.0.0:8000
```

Comprobaciones rápidas:

- `http://127.0.0.1:8000/admin/` redirige al login del admin.
- `http://127.0.0.1:8000/api/session/` responde `{"is_authenticated": false}` sin sesión.
- `http://127.0.0.1:8000/api/csrf/` establece la cookie `csrftoken`.

## Endpoints principales

- `/api/titles/` y `/api/titles/<id>/`
- `/api/categories/`, `/api/actors/`, `/api/actors/<id>/`, `/api/platforms/`
- `/api/tracking-status/`
- `/api/search/external/` (TMDB)
- `/api/csrf/`, `/api/login/`, `/api/logout/`, `/api/session/`

## Frontend

El frontend de Vite corre en `http://localhost:5173` y detecta automáticamente el backend en el puerto `8000`. Los orígenes locales ya están permitidos por CORS y CSRF en `settings.py`.

```sh
cd frontend
npm ci
npm run dev
```
