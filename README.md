# Klip

Organizador visual de pestañas: guarda lo que quieres volver a ver, ordénalo en tableros y encuéntralo desde cualquier navegador.

**[Abrir Klip](https://juanfeds.com/klip/)** · [Política de privacidad](https://juanfeds.com/klip/privacidad.html)

![Tableros de Klip con datos de ejemplo](docs/tableros.png)

![Pantalla de entrada](docs/entrada.png)

## ✨ Qué hace

- 🔐 Inicio de sesión con Google; cada usuario ve solo lo suyo.
- 🗂️ Tableros en cuadrícula o en vista libre, reordenables arrastrando.
- 📋 Pegar varias URLs a la vez.
- 🚀 Abrir todas las pestañas de un tablero de una vez.
- 🖼️ Imagen de vista previa e ícono de cada enlace.
- 🔎 Búsqueda por título y URL.
- 🗑️ Confirmación antes de eliminar y papelera para restaurar pestañas.
- 📦 Importar y exportar en JSON; exportar en CSV.
- 🌗 Tema claro y oscuro.

## 🧰 Tecnologías

React 19, Vite, CSS propio, Supabase (Postgres, Auth, Edge Functions) y GitHub Pages.

## 🚀 Desarrollo

```bash
npm install
cp .env.example .env.local   # completa la URL y la clave publicable de Supabase
npm run dev                  # http://localhost:5173/klip/
```

| Comando | Para qué |
|---|---|
| `npm test` | Pruebas |
| `npm run lint` | Lint |
| `npm run deploy` | Construye y publica en GitHub Pages |

### Configurar Supabase desde cero

1. Aplica las migraciones de `supabase/migrations/` en orden.
2. Despliega la función `supabase/functions/preview`.
3. En Authentication, activa Google (cliente OAuth web de Google Cloud) y agrega las URL del sitio y de desarrollo.

## 💾 Copias de seguridad

Una tarea de `pg_cron` guarda cada domingo (09:00 UTC) los tableros y pestañas de cada usuario y conserva las últimas 8, en un esquema que la API no expone. No se hacen copias mientras el proyecto está pausado, y no protegen de perder el proyecto: exporta el JSON de vez en cuando.

Para restaurar, desde el editor SQL:

```sql
select id, user_id, created_at from private.backups order by id desc;
select * from private.restore_backup(1);  -- el id de la copia
```

Devuelve lo que falte; no deshace ediciones ni saca cosas de la papelera.

## 📁 Estructura

```
src/         componentes, hooks, acceso a datos y utilidades
public/      logo, favicon y páginas de inicio y privacidad
supabase/    migraciones y función de vista previa
test/        pruebas de utilidades, de la función y SQL (RLS y copias)
```

## 📄 Licencia

[MIT](LICENSE).
