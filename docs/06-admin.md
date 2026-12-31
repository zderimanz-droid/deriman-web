# 06 · Panel Privado de Publicación (`/admin`)

**Estado:** `Pendiente (No iniciado)`

## Objetivo del módulo

Permitir a Deriman crear, editar, ocultar y borrar sesiones clave reales de `/entrenos` directamente desde el móvil en menos de un minuto (sin abrir código ni hacer commits manuales), manteniendo el resto de la web rápido y estático.

## Archivos que le pertenecen

*(No creados todavía — previstos para implementación futura)*
- `src/app/admin/page.tsx` (panel privado protegido)
- `src/app/admin/actions.ts` o `src/app/api/admin/entrenos/**` (operaciones CRUD autenticadas en servidor)
- Capa de persistencia ligera en servidor (p. ej. Postgres / Turso / Supabase / Blob + `revalidatePath("/entrenos")`)
- Integración de lectura en `src/app/entrenos/page.tsx` y contrato en `src/data/entrenos.ts`

## Estado actual (V2.8)

- **No iniciado.** Actualmente `/entrenos` lee `src/data/entrenos.ts` (array vacío `[]`) y no existe autenticación, base de datos ni ruta `/admin`.
- El contrato tipado `EntrenoSession` ya está definido en `src/data/entrenos.ts` y la interfaz editorial clara de lectura ya está construida en `src/components/EntrenosClient.tsx`.

## Decisiones cerradas (no revertir)

- Uso exclusivamente privado del atleta (autenticación segura en servidor con variables de entorno; nunca exponer credenciales en cliente).
- Diseñado primero para uso cómodo desde el teléfono móvil tras terminar un entreno o una competición.
- Debe soportar publicar sesiones con parciales visibles o con `parcialesReservados: true` antes de competir, y actualizar `/entrenos` con revalidación instantánea (`revalidatePath`).
- Mantener la estética clara, simple y funcional sin sobrecargar el bundle público de la web.

## Pendientes / Backlog

- Elegir la base de datos ligera definitiva para despliegue en Vercel (sin coste de mantenimiento ni complejidad innecesaria).
- Definir el mecanismo de acceso privado (sesión protegida con contraseña/token en servidor y cookie `HttpOnly`).
- Construir formulario móvil CRUD para `EntrenoSession` (crear, editar, alternar `visible` y `parcialesReservados`, añadir/reordenar bloques y borrar).
- Conectar `src/app/entrenos/page.tsx` a la base de datos con caché y revalidación bajo demanda al guardar cambios.
- Documentar variables de entorno necesarias sin almacenar secretos en el repositorio.
