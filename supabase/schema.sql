-- ============================================================
-- SATI'S · Historias Clínicas Estéticas
-- Esquema de base de datos para Supabase (PostgreSQL)
-- Ejecutar completo en el SQL Editor de Supabase.
-- ============================================================

-- ---------- Tablas ----------

create table profiles (
  id uuid primary key references auth.users(id),
  nombre text not null,
  rol text default 'profesional',
  created_at timestamptz default now()
);

create table pacientes (
  id uuid primary key default gen_random_uuid(),
  numero_orden serial,
  nombre text not null,
  direccion text,
  correo text,
  telefono text,
  foto_perfil_path text,
  created_at timestamptz default now(),
  created_by uuid references profiles(id)
);

create table historias (
  id uuid primary key default gen_random_uuid(),
  paciente_id uuid unique references pacientes(id) on delete cascade,
  alergia_medicamentos boolean,
  alergia_medicamentos_detalle text,
  reaccion_productos_piel boolean,
  reaccion_productos_detalle text,
  practica_deporte boolean,
  deporte_detalle text,
  ocupacion text,
  afecciones text[] default '{}',
  afeccion_otra text,
  servicios_interes text[] default '{}',
  firma_cliente_path text,
  firma_encargado_path text,
  fecha_firma timestamptz,
  created_at timestamptz default now()
);

create table sesiones (
  id uuid primary key default gen_random_uuid(),
  paciente_id uuid references pacientes(id) on delete cascade,
  fecha timestamptz default now(),
  servicio text not null,
  zona_tratada text,
  notas text,
  productos_usados text,
  proxima_cita date,
  profesional_id uuid references profiles(id)
);

create table fotos (
  id uuid primary key default gen_random_uuid(),
  paciente_id uuid references pacientes(id) on delete cascade,
  sesion_id uuid references sesiones(id) on delete set null,
  tipo text not null check (tipo in ('antes','despues','evolucion')),
  zona text,
  storage_path text not null,
  created_at timestamptz default now()
);

-- Índices para búsquedas frecuentes
create index idx_pacientes_nombre on pacientes using gin (to_tsvector('spanish', nombre));
create index idx_sesiones_paciente on sesiones (paciente_id, fecha desc);
create index idx_sesiones_proxima_cita on sesiones (proxima_cita) where proxima_cita is not null;
create index idx_fotos_paciente on fotos (paciente_id, created_at desc);

-- ---------- Row Level Security (OBLIGATORIO: datos de salud) ----------

alter table profiles enable row level security;
alter table pacientes enable row level security;
alter table historias enable row level security;
alter table sesiones enable row level security;
alter table fotos enable row level security;

-- Función auxiliar: ¿el usuario autenticado tiene perfil registrado?
create or replace function public.es_personal()
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (select 1 from profiles where id = auth.uid());
$$;

-- profiles: cada quien lee su propio perfil (y el personal ve los nombres del equipo)
create policy "personal lee perfiles" on profiles
  for select using (auth.uid() = id or es_personal());
create policy "cada quien actualiza su perfil" on profiles
  for update using (auth.uid() = id);

-- pacientes / historias / sesiones / fotos:
-- solo usuarios autenticados CON perfil en profiles pueden leer y escribir
create policy "personal lee pacientes" on pacientes
  for select using (es_personal());
create policy "personal crea pacientes" on pacientes
  for insert with check (es_personal());
create policy "personal actualiza pacientes" on pacientes
  for update using (es_personal());
create policy "personal elimina pacientes" on pacientes
  for delete using (es_personal());

create policy "personal lee historias" on historias
  for select using (es_personal());
create policy "personal crea historias" on historias
  for insert with check (es_personal());
create policy "personal actualiza historias" on historias
  for update using (es_personal());
create policy "personal elimina historias" on historias
  for delete using (es_personal());

create policy "personal lee sesiones" on sesiones
  for select using (es_personal());
create policy "personal crea sesiones" on sesiones
  for insert with check (es_personal());
create policy "personal actualiza sesiones" on sesiones
  for update using (es_personal());
create policy "personal elimina sesiones" on sesiones
  for delete using (es_personal());

create policy "personal lee fotos" on fotos
  for select using (es_personal());
create policy "personal crea fotos" on fotos
  for insert with check (es_personal());
create policy "personal actualiza fotos" on fotos
  for update using (es_personal());
create policy "personal elimina fotos" on fotos
  for delete using (es_personal());

-- ---------- Storage: buckets privados ----------
-- Crear los buckets (privados: public = false)

insert into storage.buckets (id, name, public)
values ('fotos-pacientes', 'fotos-pacientes', false)
on conflict (id) do nothing;

insert into storage.buckets (id, name, public)
values ('firmas', 'firmas', false)
on conflict (id) do nothing;

-- Políticas de storage: solo personal autenticado.
-- El acceso de lectura desde la app es SIEMPRE vía signed URLs (1 hora).
create policy "personal sube fotos" on storage.objects
  for insert with check (
    bucket_id in ('fotos-pacientes', 'firmas') and es_personal()
  );
create policy "personal lee fotos storage" on storage.objects
  for select using (
    bucket_id in ('fotos-pacientes', 'firmas') and es_personal()
  );
create policy "personal elimina fotos storage" on storage.objects
  for delete using (
    bucket_id in ('fotos-pacientes', 'firmas') and es_personal()
  );

-- ---------- Notas de operación ----------
-- 1. NO habilitar signup público (Authentication > Providers > Email:
--    desactivar "Enable sign ups"). Las cuentas se crean por invitación
--    desde el dashboard de Supabase.
-- 2. Al invitar a un usuario, insertar su perfil:
--    insert into profiles (id, nombre, rol) values ('<uuid del usuario>', 'Nombre', 'profesional');
-- 3. Verificar RLS: consultar cualquier tabla sin sesión debe devolver 0 filas.
-- 4. Respaldo: activar Point-in-Time Recovery o programar export semanal.
