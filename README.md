# Sati's · Historias Clínicas Estéticas

Sistema de historias clínicas para **Sati's Centro Estético** (Colombia). Digitaliza el
formulario físico de "Información de Paciente" con seguimiento por sesión y fotos de
evolución (antes/después). Diseñado móvil-primero: es una PWA instalable en la pantalla
de inicio del celular.

## Stack

- **Frontend:** React + Vite + Tailwind CSS
- **Backend/DB:** Supabase (PostgreSQL + Auth + Storage)
- **Hosting:** Netlify (deploy desde GitHub)
- **Fotos:** Supabase Storage (buckets privados, signed URLs de 1 hora)
- **Firma digital:** canvas HTML5 (react-signature-canvas)

## Funcionalidades

- **Login** con correo y contraseña (sin registro público; cuentas por invitación).
- **Lista de pacientes** con buscador por nombre/teléfono y corazón coral si hay alergias.
- **Nueva paciente** en 3 pasos (datos → salud → servicios y firma), con toggles Sí/No de
  corazones como el formulario físico, chips de afecciones/servicios, firma con el dedo
  (cliente y encargada) y autoguardado de borrador.
- **Ficha de paciente** con alerta fija de alergias y pestañas Historia · Sesiones · Fotos.
- **Nueva sesión** con fotos desde la cámara (comprimidas en el cliente a máx 1200px) y
  próxima cita.
- **Agenda** de próximas citas agrupadas por día.
- **Comparador antes/después** con slider deslizable y exportación de imagen combinada
  con marca de agua de Sati's (botón Compartir).

## Configuración

> 📋 **¿Primera vez?** Sigue la **[Guía de despliegue paso a paso](GUIA-DESPLIEGUE.md)** —
> deja el sistema funcionando en ~30 minutos, incluye pacientes de prueba
> (`supabase/seed.sql`), checklist de pruebas en celular y guion de capacitación.

### 1. Supabase

1. Crear un proyecto en [supabase.com](https://supabase.com).
2. Ejecutar **todo** el contenido de [`supabase/schema.sql`](supabase/schema.sql) en el
   SQL Editor. Esto crea las tablas, activa RLS, crea los buckets privados
   `fotos-pacientes` y `firmas`, y sus políticas.
3. **Desactivar el registro público:** Authentication → Providers → Email → apagar
   *Enable sign ups*.
4. Crear las cuentas del personal por invitación (Authentication → Users → Invite) y
   registrar su perfil:
   ```sql
   insert into profiles (id, nombre, rol) values ('<uuid-del-usuario>', 'Nombre', 'profesional');
   ```
5. Verificar RLS: consultar cualquier tabla sin sesión debe devolver 0 filas.
6. Respaldo: activar Point-in-Time Recovery o programar un export semanal.

### 2. Desarrollo local

```bash
cp .env.example .env   # llenar VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY
npm install
npm run dev
```

### 3. Netlify

1. Conectar el repositorio (la build ya está configurada en `netlify.toml`).
2. Variables de entorno: `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY`.
3. Dominio sugerido: `historias.satis.com.co`.

## Checklist de despliegue

- [ ] SQL ejecutado y RLS verificado (leer sin auth debe fallar)
- [ ] Buckets `fotos-pacientes` y `firmas` privados
- [ ] Signup público desactivado; cuentas creadas por invitación
- [ ] Variables configuradas en Netlify
- [ ] Prueba completa en el celular de la clienta (instalar como PWA)
- [ ] Respaldo activado

## Pendientes con Sati's

1. ¿Cuántas personas usarán el sistema?
2. Logo PNG con fondo transparente (hoy se usa un ícono provisional).
3. Texto legal definitivo: manifiesto + tratamiento de datos (Ley 1581 de 2012) +
   autorización de uso de imágenes — **revisar con abogado** (borrador en
   `src/lib/catalogos.js`).
4. Lista definitiva de servicios (`src/lib/catalogos.js`).
5. ¿Migrar historias en papel o arrancar de cero?
