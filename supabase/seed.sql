-- ============================================================
-- SATI'S · Pacientes de prueba
-- Ejecutar en el SQL Editor de Supabase DESPUÉS de schema.sql.
-- Sirve para probar la app antes de registrar pacientes reales.
-- Para borrarlos: delete from pacientes where correo like '%@prueba.satis';
-- ============================================================

with p1 as (
  insert into pacientes (nombre, telefono, correo, direccion)
  values ('María Camila Torres', '300 111 2233', 'maria@prueba.satis', 'Calle 10 # 5-23')
  returning id
), h1 as (
  insert into historias (
    paciente_id, alergia_medicamentos, alergia_medicamentos_detalle,
    reaccion_productos_piel, practica_deporte, deporte_detalle, ocupacion,
    afecciones, servicios_interes, fecha_firma
  )
  select id, true, 'Penicilina', false, true, 'Natación', 'Docente',
    array['alergias','sensibilidad'],
    array['faciales:limpieza_profunda','rejuvenecimiento:hidratacion_facial'],
    now()
  from p1
)
insert into sesiones (paciente_id, servicio, zona_tratada, notas, productos_usados, proxima_cita)
select id, 'faciales:limpieza_profunda', 'rostro',
  'Primera sesión. Piel sensible en mejillas.', 'Espuma limpiadora, sérum calmante',
  (current_date + interval '15 days')::date
from p1;

with p2 as (
  insert into pacientes (nombre, telefono, correo, direccion)
  values ('Luisa Fernanda Gómez', '301 444 5566', 'luisa@prueba.satis', 'Carrera 8 # 12-40')
  returning id
), h2 as (
  insert into historias (
    paciente_id, alergia_medicamentos, reaccion_productos_piel,
    practica_deporte, ocupacion, afecciones, servicios_interes, fecha_firma
  )
  select id, false, false, false, 'Comerciante',
    array[]::text[],
    array['corporales:reduccion_moldeo','depilacion_laser:axilas'],
    now()
  from p2
)
insert into sesiones (paciente_id, servicio, zona_tratada, notas, proxima_cita)
select id, 'corporales:reduccion_moldeo', 'abdomen',
  'Sesión 1 de 6 del paquete.', (current_date + interval '7 days')::date
from p2;

insert into pacientes (nombre, telefono, correo)
values ('Ana Sofía Restrepo', '302 777 8899', 'ana@prueba.satis');
