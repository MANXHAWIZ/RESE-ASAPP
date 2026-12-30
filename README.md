# Reseñas App

SaaS para que negocios en Colombia consigan más reseñas en Google con QR y NFC, y las gestionen con IA.

## Qué hay hoy (fase 1, parte 1)

- **Página pública de reseña** `/r/<negocio>`: nombre del negocio, "¿Cómo fue tu experiencia?" con estrellas, botón **"Dejar reseña en Google" siempre visible** (sin filtrar reseñas, como exige Google) y un formulario privado opcional.
- **QR por negocio** `/api/qr/<negocio>?format=png|svg`, también por empleado con `&e=nombre`.
- **Panel** `/panel` (con contraseña): crear negocios, ver y descargar su QR, visitas, clics a Google y mensajes privados.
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

## Stack

Next.js 16 (TypeScript, App Router), Tailwind CSS, Supabase (Postgres), `qrcode`.
