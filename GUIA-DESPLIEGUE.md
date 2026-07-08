# Guía de despliegue paso a paso · Sati's

Esta guía deja el sistema funcionando en internet en unos **30 minutos**.
Solo hay que copiar y pegar. Se necesitan dos cuentas gratuitas:
[supabase.com](https://supabase.com) y [netlify.com](https://netlify.com).

---

## Parte 1 · Supabase (la base de datos) — 15 min

### 1.1 Crear el proyecto

1. Entrar a **supabase.com** → *Sign in* (puede ser con la cuenta de Google).
2. Botón **New project**.
   - *Name:* `satis-historias`
   - *Database password:* generar una y **guardarla** en un lugar seguro.
   - *Region:* `South America (São Paulo)` (la más cercana a Colombia).
3. Esperar ~2 minutos a que el proyecto quede listo.

### 1.2 Crear las tablas y la seguridad

1. En el menú izquierdo: **SQL Editor** → *New query*.
2. Abrir el archivo [`supabase/schema.sql`](supabase/schema.sql) de este repositorio,
   copiar **todo** su contenido, pegarlo y presionar **Run**.
   Debe decir *Success. No rows returned*.
3. (Opcional, para probar) Repetir con [`supabase/seed.sql`](supabase/seed.sql):
   crea 3 pacientes de prueba. Se borran después con:
   ```sql
   delete from pacientes where correo like '%@prueba.satis';
   ```

### 1.3 Apagar el registro público (importante)

1. Menú izquierdo: **Authentication** → **Sign In / Providers** → **Email**.
2. Apagar **"Allow new users to sign up"** → *Save*.
   Así nadie puede crearse una cuenta por su lado.

### 1.4 Crear las cuentas del personal

Por cada persona que usará el sistema:

1. **Authentication** → **Users** → **Add user** → *Create new user*.
   - Poner su correo y una contraseña (o usar *Send invitation* para que
     la persona la elija).
2. Copiar el **User UID** que aparece en la lista (es un código largo).
3. Ir al **SQL Editor** y ejecutar (cambiando el UID y el nombre):
   ```sql
   insert into profiles (id, nombre, rol)
   values ('PEGAR-AQUÍ-EL-UID', 'Nombre de la persona', 'profesional');
   ```
   ⚠️ Sin este paso la persona puede entrar pero no verá ningún dato
   (la seguridad lo bloquea a propósito).

### 1.5 Copiar las llaves para Netlify

1. Menú izquierdo: **Project Settings** (engranaje) → **API**.
2. Anotar dos valores:
   - **Project URL** (algo como `https://abcdefgh.supabase.co`)
   - **anon public** key (un texto largo que empieza por `eyJ…`)

### 1.6 Activar el respaldo

**Project Settings** → **Database** → verificar que los *backups* diarios
estén activos (vienen activos en todos los planes). En plan de pago se
puede activar *Point-in-Time Recovery* para mayor tranquilidad.

---

## Parte 2 · Netlify (la página) — 10 min

1. Entrar a **netlify.com** → *Sign up* con la cuenta de **GitHub**.
2. **Add new site** → **Import an existing project** → **GitHub** →
   elegir el repositorio `Satys-`.
3. Netlify detecta la configuración solo (ya está en `netlify.toml`).
   Antes de darle *Deploy*, abrir **Add environment variables** y agregar:

   | Variable | Valor |
   |---|---|
   | `VITE_SUPABASE_URL` | el *Project URL* del paso 1.5 |
   | `VITE_SUPABASE_ANON_KEY` | la llave *anon public* del paso 1.5 |

4. **Deploy**. En ~2 minutos la página queda en una dirección tipo
   `https://algo.netlify.app`.
5. (Opcional) Dominio propio: **Domain settings** → *Add domain* →
   `historias.satis.com.co` y seguir las instrucciones de DNS.

> Cada vez que se actualice el código en GitHub, Netlify vuelve a
> publicar la página automáticamente. No hay que hacer nada más.

---

## Parte 3 · Instalar en el celular — 2 min

**Android (Chrome):** abrir la dirección → menú ⋮ → **"Agregar a pantalla
de inicio"** / **"Instalar app"**.

**iPhone (Safari):** abrir la dirección → botón compartir □↑ →
**"Agregar a pantalla de inicio"**.

Queda como una app más, con el ícono de Sati's.

---

## Parte 4 · Prueba completa (checklist)

Hacer esta prueba en el celular real antes de usarlo con clientas:

- [ ] Entrar con el correo y contraseña creados en 1.4
- [ ] Crear una paciente de prueba completa (los 3 pasos, con las dos firmas)
- [ ] Verificar que aparece en la lista y que el corazón coral sale si
      se marcó alergia
- [ ] Registrar una sesión con 2 fotos ("antes" y "después") y próxima cita
- [ ] Ver la cita en la pestaña Agenda
- [ ] Abrir Fotos → **Comparar antes/después** → deslizar → **Compartir**
- [ ] Cerrar sesión y comprobar que sin entrar no se ve ningún dato
- [ ] Borrar los datos de prueba

### Verificar la seguridad (1 min)

En una ventana de incógnito, abrir la página: debe pedir login y no
mostrar nada. En Supabase, **Table Editor** → `pacientes` debe mostrar
los datos solo ahí (nunca públicos).

---

## Guion de capacitación (para grabar el video)

5 minutos, mostrando el celular:

1. **Entrar** — abrir la app desde el ícono, escribir correo y contraseña
   (solo se pide la primera vez).
2. **Registrar una clienta nueva** — botón `+`, llenar los 3 pasos.
   Mostrar los corazones Sí/No y que la clienta firma con el dedo.
3. **Buscar una clienta** — escribir el nombre o teléfono arriba.
   Señalar el corazón coral = tiene alergias.
4. **Registrar una sesión** — desde la ficha, pestaña Sesiones →
   "+ Nueva sesión". Tomar las fotos "antes" ANTES del procedimiento y
   cambiar el chip a "después" para las de después. Poner la próxima cita.
5. **El momento wow** — pestaña Fotos → Comparar antes/después →
   deslizar frente a la clienta → Compartir le manda la imagen con la
   marca de Sati's por WhatsApp.
6. **La agenda** — tercera pestaña de abajo: ahí salen las citas de
   cada día.

---

## Problemas comunes

| Problema | Solución |
|---|---|
| "Correo o contraseña incorrectos" | Verificar la cuenta en Supabase → Authentication → Users |
| Entra pero no ve pacientes | Falta el `insert into profiles` del paso 1.4 |
| "Falta configurar la conexión a Supabase" | Revisar las 2 variables en Netlify y volver a desplegar |
| Las fotos no cargan | Verificar que los buckets existen (el schema.sql los crea) |
