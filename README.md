# Reseñas App

SaaS para que negocios en Colombia consigan más reseñas en Google con QR y NFC, y las gestionen con IA.

## Qué hay hoy (fase 1, parte 1)

- **Página pública de reseña** `/r/<negocio>`: nombre del negocio, "¿Cómo fue tu experiencia?" con estrellas, botón **"Dejar reseña en Google" siempre visible** (sin filtrar reseñas, como exige Google) y un formulario privado opcional.
- **QR por negocio** `/api/qr/<negocio>?format=png|svg`, también por empleado con `&e=nombre`.
- **Panel** `/panel` (con contraseña): crear negocios, ver y descargar su QR, visitas, clics a Google y mensajes privados.
- **Reseñas de Google en el panel**: se conecta la cuenta que administra el negocio y se copian nota, estrellas, texto, autor y respuesta. Necesita que Google apruebe el acceso a la API.
- **Avisos en el celular**: el panel se instala como app (PWA) y envía una notificación por cada mensaje privado. Necesita `supabase/migrations/0003_push.sql`; las llaves de envío se crean solas.
- Base de datos **Supabase**. Si no está configurada, la app corre en **modo demo** con datos en memoria.

## Correrlo en tu computador

```bash
npm install
cp .env.example .env.local   # opcional
npm run dev
```

Abre http://localhost:3000. Ejemplo: http://localhost:3000/r/cafe-la-esquina

## Publicarlo (Vercel)

1. Importa este repositorio en vercel.com.
2. Variables: `PANEL_PASSWORD` (obligatoria), `NEXT_PUBLIC_APP_URL` (tu dominio).
3. Para guardar datos de verdad: agrega la integración de Supabase desde la pestaña **Storage** de Vercel (crea `SUPABASE_URL` y `SUPABASE_SECRET_KEY`), ejecuta `supabase/migrations/0001_init.sql` en el SQL Editor de Supabase y vuelve a publicar (**Redeploy**).

## Conectar las reseñas de Google

1. En un proyecto de Google Cloud con acceso aprobado a las APIs de Business Profile, activa **Business Profile Reviews API** y **My Business Business Information API**.
2. Crea un ID de cliente OAuth de tipo web con el redireccionamiento `https://tu-dominio/panel/google/callback`.
3. En Vercel agrega `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` y `NEXT_PUBLIC_APP_URL`, y vuelve a publicar.
4. Ejecuta `supabase/migrations/0002_google_reviews.sql` en Supabase.

La Reviews API está en `v1alpha`: Google puede cambiarla.

## Stack

Next.js 16 (TypeScript, App Router), Tailwind CSS, Supabase (Postgres), `qrcode`.
