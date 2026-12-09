# Pablo Miguel Ilustración — Portafolio & Cotizador de Libros Infantiles

Sitio web minimalista bilingüe (**ES / EN**) con calculadora interactiva de costos (**USD / EUR**), formulario de solicitudes y panel privado de analíticas conectado a **MongoDB Atlas** (optimizado para el plan gratuito de 512 MB).

## 1. Cómo agregar tus ilustraciones
Copia tus archivos de imagen (`.jpg`, `.jpeg`, `.png`, `.webp`, `.avif`) dentro de:
`public/illustrations/`

El portafolio las detectará automáticamente y ocultará las láminas de muestra.  
Si quieres personalizar título bilingüe, categoría o descripción de alguna obra, edita `src/data/illustrations.ts`.

## 2. Conectar MongoDB Atlas (512 MB gratis)
1. En MongoDB Atlas, ve a **Connect → Drivers** y copia tu cadena `mongodb+srv://...`.
2. Asegúrate de tener autorizada tu IP (o `0.0.0.0/0` si desplegarás en Vercel) en **Network Access**.
3. Pega la cadena en `.env.local` en la variable `MONGODB_URI`.
4. Cambia `ADMIN_PASSWORD` en `.env.local` por una contraseña personal antes de publicar el sitio.

## 3. Ejecutar en local
```bash
npm run dev
```
* Portafolio y cotizador: `http://localhost:3000`
* Panel privado de estadísticas: `http://localhost:3000/dashboard`
