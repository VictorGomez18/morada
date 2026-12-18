# Morada

Catálogo de muebles con medidas reales y visualización a escala: subes una foto de tu espacio, marcas una medida conocida y colocas la pieza con su tamaño real, con aviso si no cabe.

## Stack
React 18 · TypeScript · Vite · Tailwind CSS · Framer Motion · Go (Gin) · Supabase (opcional) · Gemini API (opcional)

## Ejecutar solo el frontend (no necesita backend)
cd frontend
npm install
npm run dev

El catálogo sale de `frontend/public/products.json` y el compositor funciona en el navegador.

## Con backend (opcional)
cd backend
cp .env.example .env   # rellena Supabase y/o GEMINI_API_KEY
go run .
En `frontend/.env`: VITE_USE_API=true

## Aviso
Las visualizaciones son ilustrativas y no garantizan las dimensiones físicas.