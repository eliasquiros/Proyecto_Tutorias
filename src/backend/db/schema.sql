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

-- La cuenta se crea al confirmar el correo. Los datos opcionales son para quien entre con Google (HU-05)
create table usuarios (
  -- 9 dígitos al azar: no revela cuántos usuarios hay ni permite adivinar otros
  id integer primary key default 100000000 + floor(random() * 900000000)::integer,
  rol_id smallint not null default 1 references roles,
  correo text not null unique check (correo = lower(correo)),
  correo_confirmado boolean not null default false,
  nombre text not null default '',
  apellidos text,
  username text unique check (username ~ '^[a-z0-9._]{3,20}$'),
  fecha_nacimiento date,
  condiciones_aceptadas_en timestamptz,
  codigo_invitacion text unique check (codigo_invitacion ~ '^[0-9]{6}$'),
  invitado_por integer references usuarios check (invitado_por <> id),
  suspendido_en timestamptz,
  motivo_suspension text,
  creado_en timestamptz not null default now(),
  actualizado_en timestamptz not null default now(),
  constraint usuarios_registro_completo check (
    condiciones_aceptadas_en is null
    or (nombre <> '' and num_nulls(apellidos, username, fecha_nacimiento, codigo_invitacion) = 0)
  ),
  constraint usuarios_suspension_con_motivo check (suspendido_en is null or motivo_suspension is not null)
);
create index on usuarios (invitado_por);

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
  creado_en timestamptz not null default now(),
  actualizado_en timestamptz not null default now(),
  unique (proveedor, cuenta_en_proveedor),
  check (proveedor <> 'credential' or hash_contrasena is not null)
);
create index on credenciales (usuario_id);

create table accesos (
  id bigint generated always as identity primary key,
  usuario_id integer not null references usuarios on delete cascade,
  token text not null unique,
  vence_en timestamptz not null,
  creado_en timestamptz not null default now(),
  actualizado_en timestamptz not null default now()
);
create index on accesos (usuario_id);

create table verificaciones (
  id bigint generated always as identity primary key,
  hash_enlace text not null,
  contenido text not null,
  vence_en timestamptz not null,
  creado_en timestamptz not null default now(),
  actualizado_en timestamptz not null default now()
);
create index on verificaciones (hash_enlace);

-- ───────────── Oferta ─────────────

-- Un tutor es un usuario con datos adicionales
create table tutores (
  usuario_id integer primary key references usuarios,
  presentacion text not null,
  foto text,
  modalidad text not null check (modalidad in ('presencial', 'virtual', 'ambas')),
  telefono text not null, -- para que el equipo lo contacte
  telefono_sinpe text not null,
  titular_sinpe text not null,
  creado_en timestamptz not null default now()
);

create table cursos (
  id smallint generated always as identity primary key,
  nombre text not null unique,
  precio_individual integer not null check (precio_individual > 0),
  precio_grupo_de_4 integer not null check (precio_grupo_de_4 > 0),
  precio_grupo_de_3 integer not null check (precio_grupo_de_3 >= precio_grupo_de_4),
  activo boolean not null default true,
  creado_en timestamptz not null default now()
);
insert into cursos (nombre, precio_individual, precio_grupo_de_4, precio_grupo_de_3) values
  ('Cálculo Diferencial e Integral', 8000, 3000, 4000),
  ('Física I', 8000, 3000, 4000);

create table tutores_cursos (
  id uuid primary key default gen_random_uuid(),
  tutor_id integer not null references tutores,
  curso_id smallint not null references cursos,
  nota numeric(5, 2) not null check (nota between 0 and 100),
  prueba_nota text,
  estado text not null default 'en_revision' check (estado in ('en_revision', 'aprobado', 'rechazado')),
  motivo_rechazo text,
  revisado_por integer references usuarios check (revisado_por <> tutor_id),
  revisado_en timestamptz,
  creado_en timestamptz not null default now(),
  unique (tutor_id, curso_id),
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
  creado_en timestamptz not null default now(),
  constraint horarios_sin_choques exclude using gist (tutor_id with =, tstzrange(inicio, fin) with &&)
);
create index on horarios (inicio);

-- ───────────── Reservas ─────────────

-- La tutoría. Individual o grupal, según el tipo
create table sesiones (
  id uuid primary key default gen_random_uuid(),
  horario_id uuid not null references horarios,
  curso_id smallint not null references cursos,
  modalidad text not null check (modalidad in ('presencial', 'virtual')),
  tipo text not null check (tipo in ('individual', 'grupal')),
  estado text not null default 'pendiente'
    check (estado in ('pendiente', 'confirmada', 'realizada', 'vencida', 'cancelada')),
  codigo_grupo text unique,
  fecha_limite_grupo timestamptz,
  motivo_cancelacion text,
  cancelada_por integer references usuarios, -- vacío si la canceló el sistema
  cancelada_en timestamptz,
  creado_en timestamptz not null default now(),
  check (num_nulls(codigo_grupo, fecha_limite_grupo) = case tipo when 'grupal' then 0 else 2 end),
  check (estado <> 'cancelada' or num_nulls(motivo_cancelacion, cancelada_en) = 0)
);
create unique index sesiones_una_activa_por_horario on sesiones (horario_id)
  where estado not in ('vencida', 'cancelada');

-- La reserva: une a cada estudiante con su sesión. En un grupo hay una fila por persona
create table usuarios_sesiones (
  id uuid primary key default gen_random_uuid(),
  sesion_id uuid not null references sesiones,
  estudiante_id integer not null references usuarios,
  es_organizador boolean not null default false,
  estado text not null default 'pendiente_de_pago' check (
    estado in ('pendiente_de_pago', 'pago_en_revision', 'pago_rechazado', 'pagada', 'vencida', 'cancelada')
  ),
  precio integer not null check (precio > 0),
  fecha_limite_pago timestamptz not null,
  temas text,
  acepto_seguir_con_3 boolean,
  asistencia text check (asistencia in ('presente', 'ausente')),
  creado_en timestamptz not null default now(),
  unique (sesion_id, estudiante_id)
);
create index on usuarios_sesiones (estudiante_id);

create table cancelaciones_reserva (
  reserva_id uuid primary key references usuarios_sesiones,
  motivo text not null,
  cancelada_por integer references usuarios, -- vacío si la canceló el sistema
  creado_en timestamptz not null default now()
);

-- Una sesión individual admite 1 reserva vigente y una grupal, 4, aunque lleguen a la vez
create function limitar_cupos() returns trigger language plpgsql as $$
declare
  cupos integer;
begin
  select case tipo when 'grupal' then 4 else 1 end into cupos from sesiones where id = new.sesion_id for update;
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
  enlace text not null,
  creado_en timestamptz not null default now()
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
  creado_en timestamptz not null default now(),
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
  estado text not null default 'esperando_datos' check (estado in ('esperando_datos', 'pendiente', 'realizada')),
  telefono_sinpe text,
  titular_sinpe text,
  fecha_limite timestamptz,
  referencia text,
  realizada_por integer references usuarios,
  realizada_en timestamptz,
  creado_en timestamptz not null default now(),
  check (estado = 'esperando_datos' or num_nulls(telefono_sinpe, titular_sinpe, fecha_limite) = 0),
  check (estado <> 'realizada' or num_nulls(referencia, realizada_por, realizada_en) = 0)
);
create index on devoluciones (reserva_id);

create table pagos_a_tutores (
  id uuid primary key default gen_random_uuid(),
  sesion_id uuid not null unique references sesiones,
  monto_total integer not null check (monto_total > 0),
  comision integer not null check (comision between 0 and monto_total),
  monto_tutor integer generated always as (monto_total - comision) stored,
  pagable_desde timestamptz not null,
  estado text not null default 'pendiente' check (estado in ('pendiente', 'pagado')),
  referencia text,
  pagado_por integer references usuarios,
  pagado_en timestamptz,
  creado_en timestamptz not null default now(),
  check (estado <> 'pagado' or num_nulls(referencia, pagado_por, pagado_en) = 0)
);

-- Vacía hasta definir los montos (P6)
create table motivos_descuento (
  id smallint generated always as identity primary key,
  nombre text not null unique,
  monto integer not null check (monto > 0),
  dias_de_validez integer not null check (dias_de_validez > 0),
  activo boolean not null default true,
  creado_en timestamptz not null default now()
);

create table descuentos (
  id uuid primary key default gen_random_uuid(),
  usuario_id integer not null references usuarios,
  motivo_id smallint not null references motivos_descuento,
  monto integer not null check (monto > 0),
  vence_en timestamptz not null,
  reserva_origen_id uuid references usuarios_sesiones,
  reserva_uso_id uuid unique references usuarios_sesiones,
  creado_en timestamptz not null default now(),
  unique (usuario_id, motivo_id, reserva_origen_id)
);

-- ───────────── Después de la sesión ─────────────

create table resenas (
  id uuid primary key default gen_random_uuid(),
  reserva_id uuid not null unique references usuarios_sesiones,
  calificacion smallint not null check (calificacion between 1 and 5),
  comentario text,
  oculta_por integer references usuarios,
  motivo_ocultamiento text,
  creado_en timestamptz not null default now(),
  check (oculta_por is null or motivo_ocultamiento is not null)
);

create table reportes (
  id uuid primary key default gen_random_uuid(),
  sesion_id uuid not null references sesiones,
  autor_id integer not null references usuarios,
  tipo text not null check (
    tipo in ('no_se_dio', 'ausencia', 'atraso', 'asistencia_mal_registrada', 'mala_conducta', 'otro')
  ),
  descripcion text not null,
  estado text not null default 'abierto' check (estado in ('abierto', 'resuelto')),
  solucion text,
  atendido_por integer references usuarios,
  creado_en timestamptz not null default now(),
  check (estado <> 'resuelto' or num_nulls(solucion, atendido_por) = 0)
);
create index on reportes (sesion_id);

commit;
