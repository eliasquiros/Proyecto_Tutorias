-- Esquema completo de la base de datos (PostgreSQL 18). Explicación: MODELO_DE_DATOS.md
-- Se ejecuta una sola vez sobre una base vacía. Los montos están en colones, sin decimales.

begin;

-- Permite impedir horarios que choquen
create extension if not exists btree_gist;

-- ───────────── Cuentas ─────────────

create table roles (
  id smallint primary key,
  nombre text not null unique
);
insert into roles (id, nombre) values (1, 'usuario'), (2, 'administrador');

-- La cuenta se crea al confirmar el correo o al entrar con Google. Los datos opcionales son para quien
-- entró con Google y todavía no los completa
create table usuarios (
  -- 9 dígitos al azar: no revela cuántos usuarios hay ni permite adivinar otros
  id integer primary key default 100000000 + floor(random() * 900000000)::integer,
  rol_id smallint not null default 1 references roles,
  activo boolean not null default true, -- falso si la persona eliminó su cuenta; la suspensión va aparte
  correo text unique check (correo = lower(correo)),
  nombre text not null default '',
  apellidos text,
  username text unique check (username ~ '^[a-z0-9._]{3,20}$'),
  fecha_nacimiento date,
  condiciones_aceptadas_en timestamptz,
  codigo_invitacion text unique check (codigo_invitacion ~ '^[0-9]{6}$'),
  invitado_por integer references usuarios check (invitado_por <> id),
  -- Una cuenta eliminada puede quedar sin datos personales
  constraint usuarios_activo_con_correo check (not activo or correo is not null),
  constraint usuarios_registro_completo check (
    not activo
    or condiciones_aceptadas_en is null
    or (nombre <> '' and num_nulls(apellidos, username, fecha_nacimiento, codigo_invitacion) = 0)
  )
);
create index on usuarios (invitado_por);

create table suspensiones (
  id bigint generated always as identity primary key,
  usuario_id integer not null references usuarios on delete cascade,
  motivo text not null,
  suspendido_por integer not null references usuarios,
  suspendido_en timestamptz not null default now(),
  levantada_en timestamptz check (levantada_en >= suspendido_en),
  check (suspendido_por <> usuario_id)
);
create unique index suspensiones_una_vigente_por_usuario on suspensiones (usuario_id) where levantada_en is null;

-- Un código de invitación sirve para 2 personas, aunque se use a la vez
create function limitar_invitaciones() returns trigger language plpgsql as $$
begin
  perform from usuarios where id = new.invitado_por for update;
  if (select count(*) from usuarios where invitado_por = new.invitado_por and id <> new.id) >= 2 then
    raise exception 'El código de invitación ya se usó 2 veces'
      using errcode = 'check_violation', constraint = 'usuarios_limite_de_invitaciones';
  end if;
  return new;
end $$;
create trigger limitar_invitaciones before insert or update of invitado_por on usuarios
  for each row when (new.invitado_por is not null) execute function limitar_invitaciones();

-- Formas de entrar: contraseña (proveedor 'credential') o Google
create table credenciales (
  id bigint generated always as identity primary key,
  usuario_id integer not null references usuarios on delete cascade,
  proveedor text not null,
  cuenta_en_proveedor text not null,
  hash_contrasena text,
  unique (proveedor, cuenta_en_proveedor),
  check (proveedor <> 'credential' or hash_contrasena is not null)
);
create index on credenciales (usuario_id);

create table accesos (
  id bigint generated always as identity primary key,
  usuario_id integer not null references usuarios on delete cascade,
  token text not null unique,
  vence_en timestamptz not null,
  creado_en timestamptz not null default now() -- lo exige Better Auth
);
create index on accesos (usuario_id);

-- Quien llenó el registro y todavía no confirma su correo. Se borra al confirmar o después de vencer
create table registros_pendientes (
  hash_enlace text primary key,
  correo text not null,
  nombre text not null,
  apellidos text not null,
  username text not null,
  fecha_nacimiento date not null,
  hash_contrasena text not null,
  invitado_por integer references usuarios on delete set null,
  condiciones_aceptadas_en timestamptz not null,
  vence_en timestamptz not null
);

-- Enlaces para crear una contraseña nueva. Se borran al usarse o después de vencer
create table recuperaciones_contrasena (
  hash_enlace text primary key,
  usuario_id integer not null references usuarios on delete cascade,
  vence_en timestamptz not null
);
create index on recuperaciones_contrasena (usuario_id);

-- ───────────── Oferta ─────────────

-- A dónde se envía dinero. No se edita: si alguien cambia de cuenta, se agrega otra,
-- y así una devolución conserva la cuenta a la que se envió
create table cuentas_sinpe (
  id integer generated always as identity primary key,
  telefono text not null,
  titular text not null,
  unique (telefono, titular)
);

-- Un tutor es un usuario con datos adicionales
create table tutores (
  usuario_id integer primary key references usuarios,
  presentacion text not null,
  foto text,
  modalidad text not null check (modalidad in ('presencial', 'virtual', 'ambas')),
  telefono text not null, -- para que el equipo lo contacte
  cuenta_sinpe_id integer not null references cuentas_sinpe
);

create table cursos (
  id smallint generated always as identity primary key,
  nombre text not null unique,
  precio_individual integer not null check (precio_individual > 0),
  precio_grupo_de_4 integer not null check (precio_grupo_de_4 > 0),
  precio_grupo_de_3 integer not null check (precio_grupo_de_3 >= precio_grupo_de_4),
  activo boolean not null default true
);
insert into cursos (nombre, precio_individual, precio_grupo_de_4, precio_grupo_de_3) values
  ('Cálculo Diferencial e Integral', 8000, 3000, 4000),
  ('Física I', 8000, 3000, 4000);

create table tutores_cursos (
  tutor_id integer not null references tutores,
  curso_id smallint not null references cursos,
  nota numeric(5, 2) not null check (nota between 0 and 100),
  prueba_nota text,
  estado text not null default 'en_revision' check (estado in ('en_revision', 'aprobado', 'rechazado')),
  motivo_rechazo text,
  revisado_por integer references usuarios check (revisado_por <> tutor_id),
  revisado_en timestamptz,
  primary key (tutor_id, curso_id),
  check (estado = 'en_revision' or num_nulls(revisado_por, revisado_en) = 0),
  check (estado <> 'rechazado' or motivo_rechazo is not null)
);

create table horarios (
  id uuid primary key default gen_random_uuid(),
  tutor_id integer not null references tutores,
  inicio timestamptz not null,
  fin timestamptz not null check (fin > inicio),
  modalidad text not null check (modalidad in ('presencial', 'virtual')),
  acepta_grupo boolean not null,
  constraint horarios_sin_choques exclude using gist (tutor_id with =, tstzrange(inicio, fin) with &&)
);
create index on horarios (inicio);

-- ───────────── Reservas ─────────────

-- La tutoría. Es grupal si tiene una fila en grupos; si no, es individual
create table sesiones (
  id uuid primary key default gen_random_uuid(),
  horario_id uuid not null references horarios,
  curso_id smallint not null references cursos,
  precio_por_persona integer not null check (precio_por_persona > 0),
  estado text not null default 'pendiente'
    check (estado in ('pendiente', 'confirmada', 'realizada', 'vencida', 'cancelada'))
);
create unique index sesiones_una_activa_por_horario on sesiones (horario_id)
  where estado not in ('vencida', 'cancelada');

create table grupos (
  sesion_id uuid primary key references sesiones,
  organizador_id integer not null references usuarios,
  codigo text not null unique,
  fecha_limite timestamptz not null
);

create table cancelaciones_sesion (
  sesion_id uuid primary key references sesiones,
  motivo text not null,
  cancelada_por integer references usuarios, -- vacío si la canceló el sistema
  cancelada_en timestamptz not null default now()
);

-- La reserva: une a cada estudiante con su sesión. En un grupo hay una fila por persona
create table usuarios_sesiones (
  id uuid primary key default gen_random_uuid(),
  sesion_id uuid not null references sesiones,
  estudiante_id integer not null references usuarios,
  estado text not null default 'pendiente_de_pago' check (
    estado in ('pendiente_de_pago', 'pago_en_revision', 'pago_rechazado', 'pagada', 'vencida', 'cancelada')
  ),
  fecha_limite_pago timestamptz not null, -- en un grupo, cada quien se une en un momento distinto
  temas text,
  acepto_seguir_con_3 boolean,
  asistencia text check (asistencia in ('presente', 'ausente')),
  unique (sesion_id, estudiante_id)
);
create index on usuarios_sesiones (estudiante_id);

-- Solo si se cancela una reserva. Si se cancela la sesión completa, el motivo está en cancelaciones_sesion
create table cancelaciones_reserva (
  reserva_id uuid primary key references usuarios_sesiones,
  motivo text not null,
  cancelada_por integer references usuarios, -- vacío si la canceló el sistema
  cancelada_en timestamptz not null default now()
);

-- Una sesión individual admite 1 reserva vigente y una grupal, 4, aunque lleguen a la vez
create function limitar_cupos() returns trigger language plpgsql as $$
declare
  cupos integer;
begin
  perform from sesiones where id = new.sesion_id for update;
  cupos := case when exists (select from grupos where sesion_id = new.sesion_id) then 4 else 1 end;
  if (
    select count(*) from usuarios_sesiones
    where sesion_id = new.sesion_id and id <> new.id and estado not in ('vencida', 'cancelada')
  ) >= cupos then
    raise exception 'La sesión ya no tiene cupos'
      using errcode = 'check_violation', constraint = 'usuarios_sesiones_limite_de_cupos';
  end if;
  return new;
end $$;
create trigger limitar_cupos before insert or update of estado, sesion_id on usuarios_sesiones
  for each row when (new.estado not in ('vencida', 'cancelada')) execute function limitar_cupos();

-- Enlaces de la sesión: la llamada, para quien reservó, y el material, para quien asistió
create table materiales (
  id uuid primary key default gen_random_uuid(),
  sesion_id uuid not null references sesiones,
  tipo text not null check (tipo in ('llamada', 'material')),
  titulo text not null,
  enlace text not null
);
create index on materiales (sesion_id);
create unique index materiales_una_llamada_por_sesion on materiales (sesion_id) where tipo = 'llamada';

-- ───────────── Dinero ─────────────

create table pagos (
  id uuid primary key default gen_random_uuid(),
  reserva_id uuid not null references usuarios_sesiones,
  monto_esperado integer not null check (monto_esperado > 0),
  monto_recibido integer check (monto_recibido >= 0),
  numero_comprobante text not null,
  archivo_comprobante text not null,
  estado text not null default 'en_revision' check (estado in ('en_revision', 'aprobado', 'rechazado')),
  motivo_rechazo text,
  revisado_por integer references usuarios,
  revisado_en timestamptz,
  enviado_en timestamptz not null default now(), -- para saber si llegó a tiempo (HU-52)
  check (estado = 'en_revision' or num_nulls(revisado_por, revisado_en) = 0),
  check (estado <> 'aprobado' or monto_recibido is not null),
  check (estado <> 'rechazado' or motivo_rechazo is not null)
);
create index on pagos (reserva_id);

create table devoluciones (
  id uuid primary key default gen_random_uuid(),
  reserva_id uuid not null references usuarios_sesiones,
  monto integer not null check (monto > 0),
  motivo text not null,
  -- Vacías hasta que el estudiante indica dónde recibir el dinero
  cuenta_sinpe_id integer references cuentas_sinpe,
  fecha_limite timestamptz,
  -- Vacías hasta que se envía
  referencia text,
  realizada_por integer references usuarios,
  realizada_en timestamptz,
  check (num_nulls(cuenta_sinpe_id, fecha_limite) in (0, 2)),
  check (num_nulls(referencia, realizada_por, realizada_en) in (0, 3)),
  check (realizada_en is null or cuenta_sinpe_id is not null)
);
create index on devoluciones (reserva_id);

-- Las tres últimas columnas están vacías hasta que se paga
create table pagos_a_tutores (
  sesion_id uuid primary key references sesiones,
  monto_total integer not null check (monto_total > 0),
  comision integer not null check (comision between 0 and monto_total),
  referencia text,
  pagado_por integer references usuarios,
  pagado_en timestamptz,
  check (num_nulls(referencia, pagado_por, pagado_en) in (0, 3))
);

-- Vacía hasta definir los montos (P6)
create table motivos_descuento (
  id smallint generated always as identity primary key,
  nombre text not null unique,
  monto integer not null check (monto > 0),
  dias_de_validez integer not null check (dias_de_validez > 0),
  activo boolean not null default true
);

create table descuentos (
  id uuid primary key default gen_random_uuid(),
  usuario_id integer not null references usuarios,
  motivo_id smallint not null references motivos_descuento,
  monto integer not null check (monto > 0),
  vence_en timestamptz not null,
  reserva_origen_id uuid references usuarios_sesiones,
  reserva_uso_id uuid unique references usuarios_sesiones,
  unique (usuario_id, motivo_id, reserva_origen_id)
);

-- ───────────── Después de la sesión ─────────────

create table resenas (
  reserva_id uuid primary key references usuarios_sesiones,
  calificacion smallint not null check (calificacion between 1 and 5),
  comentario text,
  oculta_por integer references usuarios,
  motivo_ocultamiento text,
  check (num_nulls(oculta_por, motivo_ocultamiento) in (0, 2))
);

-- Está resuelto cuando tiene solución
create table reportes (
  id uuid primary key default gen_random_uuid(),
  sesion_id uuid not null references sesiones,
  autor_id integer not null references usuarios,
  tipo text not null check (
    tipo in ('no_se_dio', 'ausencia', 'atraso', 'asistencia_mal_registrada', 'mala_conducta', 'otro')
  ),
  descripcion text not null,
  solucion text,
  atendido_por integer references usuarios,
  enviado_en timestamptz not null default now(), -- hay 3 días para reclamar (HU-35)
  check (num_nulls(solucion, atendido_por) in (0, 2))
);
create index on reportes (sesion_id);

-- ───────────── Auditoría ─────────────

-- Cuándo se creó, editó o borró cada registro. No guarda los valores, que pueden ser datos personales
create table auditoria (
  id bigint generated always as identity primary key,
  tabla text not null,
  registro text not null,
  accion text not null check (accion in ('crear', 'editar', 'borrar')),
  ocurrio_en timestamptz not null default now()
);
create index on auditoria (tabla, registro);

create function registrar_auditoria() returns trigger language plpgsql as $$
declare
  fila jsonb := to_jsonb(coalesce(new, old));
begin
  insert into auditoria (tabla, registro, accion) values (
    tg_table_name,
    (select string_agg(fila ->> columna, ',') from unnest(tg_argv) as columna),
    case tg_op when 'INSERT' then 'crear' when 'UPDATE' then 'editar' else 'borrar' end
  );
  return null;
end $$;

-- Se activa en todas las tablas, menos en las de datos que vencen solos
do $$
declare
  tabla record;
begin
  for tabla in
    select indrelid::regclass as nombre, string_agg(quote_literal(attname), ', ') as columnas_de_la_llave
    from pg_index
    join pg_class on pg_class.oid = indrelid
    join pg_attribute on attrelid = indrelid and attnum = any (indkey)
    where indisprimary
      and relnamespace = 'public'::regnamespace
      and relname not in ('auditoria', 'accesos', 'registros_pendientes', 'recuperaciones_contrasena')
    group by indrelid
  loop
    execute format(
      'create trigger auditar after insert or update or delete on %s for each row execute function registrar_auditoria(%s)',
      tabla.nombre, tabla.columnas_de_la_llave
    );
  end loop;
end $$;

commit;
