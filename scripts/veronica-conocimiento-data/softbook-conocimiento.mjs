export const SOFTBOOK_CONOCIMIENTO = [
  {
    slug: "softbook-acceso-onboarding-navegacion",
    sistema: "SoftBook",
    modulo: "Acceso, Onboarding, Roles y Navegación",
    ruta_app: "/login",
    titulo:
      "Cómo entrar a SoftBook con Google, crear tu salón o unirte por invitación, roles y navegación",
    resumen:
      "SoftBook inicia sesión 100% con Google OAuth (`/login`), crea negocio o conecta invitaciones en `/onboarding`, y navega por 6 pestañas (Agenda, Clientas, Servicios y Equipo, Recordatorios, WhatsApp y Ajustes) según el rol.",
    keywords: [
      "softbook",
      "login softbook",
      "iniciar sesion softbook",
      "google",
      "onboarding",
      "invitacion",
      "equipo",
      "roles",
      "propietaria",
      "administradora",
      "recepcion",
      "especialista",
      "worker",
      "tema oscuro",
      "cerrar sesion",
      "sede",
      "alerta recepcion",
    ],
    prerrequisitos: "Cuenta de Google (Gmail).",
    preguntas_diagnosticas:
      "¿Estás intentando entrar por primera vez a SoftBook, unirte a un salón al que te invitaron, o no te aparece alguna pestaña del menú?",
    pasos_detallados:
      "INICIAR SESIÓN (`/login`):\n" +
      "1. En SoftBook NO hay usuario y contraseña: haz clic en *Continuar con Google* y elige tu cuenta Gmail.\n\n" +
      "PRIMERA VEZ (`/onboarding`):\n" +
      "• *Si te invitaron a un salón:* haz clic en *¿Te invitaron a un equipo?* (debes haber entrado con el MISMO correo Gmail al que te invitaron).\n" +
      "• *Si vas a crear tu propio salón:* escribe el *Nombre del negocio* y haz clic en *Ir a mi Agenda* (se configura automáticamente en horario Lun–Sáb 8am–6pm, salida máx. 8pm, Dom cerrado, moneda COP).\n\n" +
      "MENÚ Y ROLES:\n" +
      "• Pestañas arriba (PC) o barra inferior (celular): *Agenda* (`/`), *Clientas* (`/clientes`), *Servicios y Equipo* (`/equipo`), *Recordatorios* (`/recordatorios`, oculta para Especialistas), *WhatsApp* (`/whatsapp`) y *Ajustes* (`/ajustes`).\n" +
      "• Arriba a la derecha: selector de sede (si tienes más de 1 negocio), botón *Luna/Sol* (modo oscuro/claro), tu rol (*Propietaria*, *Administradora*, *Recepción*, *Especialista*) y botón *Cerrar sesión*.\n" +
      "• *Barra roja de alerta global:* Cuando una clienta pide hablar con recepción en WhatsApp, aparece una barra arriba con sonido en 3 llamados (0, 30 y 60 min) y botones *Atender en WhatsApp* y *Ya atendida*.",
    campos_formulario: [
      {
        campo: "Continuar con Google (Login)",
        tipo: "botón OAuth",
        obligatorio: true,
        valor_defecto: "N/A",
        nota: "Único método de ingreso en SoftBook.",
      },
      {
        campo: "Nombre del negocio (Onboarding)",
        tipo: "texto",
        obligatorio: true,
        valor_defecto: "",
        nota: "Obligatorio para crear negocio nuevo.",
      },
    ],
    trampas_y_errores:
      "• *'Le di a ¿Te invitaron a un equipo? y no hizo nada':* Si tu correo Gmail no coincide exactamente con la invitación activa, el botón vuelve a quedar igual sin mostrar aviso. Verifica que entraste con el correo Gmail exacto al que te invitaron.\n" +
      "• *'No puedo entrar a WhatsApp ni Recordatorios' (rol Especialista / worker):* Es normal; las especialistas solo pueden ver su agenda, clientas (solo lectura) y servicios/comisiones, pero *WhatsApp* y *Recordatorios* muestran *Acceso restringido*.",
    preguntas_frecuentes:
      "• *¿Por qué al cambiar de pestaña en SoftBook no se borra lo que estaba buscando?* Porque SoftBook mantiene las pestañas abiertas en memoria (*keep-alive*) para trabajar rápido sin perder filtros.",
    prioridad: 7,
  },
  {
    slug: "softbook-agenda-vistas-filtros",
    sistema: "SoftBook",
    modulo: "Agenda - Vistas, Filtros y Lectura del Calendario",
    ruta_app: "/",
    titulo:
      "Cómo usar la Agenda de SoftBook (vistas Día, Semana, Mes, Lista, filtros, colores y por qué no se ven canceladas)",
    resumen:
      "Operación de la pantalla principal Agenda (`/`): 4 vistas, botón Ver 24h, barra lateral de filtros y KPIs, buscador en vivo, códigos de color/badges y regla clave de citas canceladas ocultas.",
    keywords: [
      "agenda",
      "calendario",
      "vista dia",
      "vista semana",
      "vista mes",
      "vista lista",
      "ver 24h",
      "filtros",
      "canceladas no salen",
      "no veo cita cancelada",
      "sobreagendada",
      "valoracion",
      "bot ia",
      "relevo",
      "mini calendario",
      "buscar cita",
      "anticipo",
      "badge anticipo",
      "saldo restante",
    ],
    prerrequisitos: "Haber iniciado sesión en SoftBook.",
    preguntas_diagnosticas:
      "¿En qué vista estás (*Día*, *Semana*, *Mes* o *Lista*)? ¿Estás buscando una cita específica o no te aparece una cita cancelada/reprogramada?",
    pasos_detallados:
      "NAVEGACIÓN SUPERIOR DE LA AGENDA (`/`):\n" +
      "• Izquierda: flechas `<` / `>` y botón *Hoy* para moverte de fecha (en celular toca *Filtros* para abrir la barra lateral).\n" +
      "• Derecha: selector de vista (*Día*, *Semana*, *Mes*, *Lista*), buscador *Buscar clienta o servicio...*, botón *Ver 24h* (en vista Día para ver de 00:00 a 24:00), botón de refrescar (`↻`), campana de *Reconfirmación mañana* (si hay pendientes) y botón principal *Nueva Cita* (`+`).\n\n" +
      "BARRA LATERAL IZQUIERDA:\n" +
      "• 3 indicadores clicables: *Citas hoy* (salta a hoy), *Mañana 24h* (abre pendientes de reconfirmar mañana) y *Sofía WA* (lleva a `/whatsapp`).\n" +
      "• Selectores: *Ver agenda por*, *Especialista* (con casillas para prender/apagar columnas individuales) y *Estado de la reserva* (*Mostrar todas*, *Agendadas*, *Confirmadas*, *Completadas*, *Canceladas*, *No asistió*).\n" +
      "• *Mini calendario* para saltar rápido a cualquier día y sección *Herramientas* (*Reconfirmar mañana*, *Lista de espera*, *Importar / Exportar Excel*).\n\n" +
      "QUÉ SIGNIFICAN LAS ETIQUETAS Y BADGES EN LAS TARJETAS DE CITA:\n" +
      "• *Anticipo $XX.XXX* (badge destacado en Día, Semana, Mes y Lista) = La cita tiene un anticipo informativo registrado (`paid_amount > 0`).\n" +
      "• `Val.` = Valoración capilar.\n" +
      "• `Sobreag.` (borde punteado amarillo) = Cita sobreagendada simultánea.\n" +
      "• `Canc. y reag.` = Cancelada y reagendada automáticamente por el bot Sofía.\n" +
      "• `1/2`, `2/2` = Procedimiento partido en varias partes.\n" +
      "• Ícono flechas cruzadas + `Relevo ·` = Tramo entregado a otra especialista.\n" +
      "• Ícono robot = Agendada o modificada por Sofía IA.\n" +
      "• Bloque semitransparente rayado debajo = *Tiempo extra*.",
    campos_formulario: [],
    trampas_y_errores:
      "• ⚠️ *'Cancelé una cita o la marqué No asistió y desapareció de la Agenda':* En vistas *Día*, *Semana* y *Mes*, cuando el filtro *Estado de la reserva* está en *Mostrar todas*, las citas *Canceladas* y *No asistió* normales se OCULTAN automáticamente (solo quedan visibles las *Canceladas y reagendadas* por el bot). Para verlas, cambia *Estado de la reserva* a *Canceladas* o *No asistió*, o pasa a la vista *Lista*.\n" +
      "• *Banner amarillo 'Horario abierto 24 h activo':* Aparece si tus horarios están 00:00–23:59 todos los días; haz clic en *Configurar horarios* para ir a *Ajustes* y definir apertura/cierre reales.\n" +
      "• *Columna 'Nombre · Inactiva':* Si desactivaste una trabajadora que aún tenía citas futuras, sigue apareciendo su columna en modo lectura para que puedas reasignarlas.",
    preguntas_frecuentes:
      "• *¿Cómo agendo rápido en un hueco libre de una estilista?* En vista *Día*, simplemente haz clic directo sobre el espacio vacío en la columna de esa estilista (aparece `+ Agendar`) — abre *Nueva Cita* ya con la fecha, estilista y hora precargadas.",
    prioridad: 8,
  },
  {
    slug: "softbook-nueva-cita",
    sistema: "SoftBook",
    modulo: "Agenda - Agendar Nueva Cita",
    ruta_app: "/",
    titulo:
      "Cómo agendar una Nueva Cita en SoftBook (clienta, combo, duración, horario, anticipo en Paso 4, citas simultáneas y comisión)",
    resumen:
      "Flujo completo de 4 pasos del modal 'Agendar nueva cita' (`NewAppointmentModal`): elegir o crear clienta, seleccionar 1 o varios servicios, ajustar duración en combos, elegir fecha/estilista/horario, Paso 4 con Forma de pago, campo Anticipo (sin placeholder y con cálculo de Saldo restante en tiempo real), estado, comisión 40+2 y consentimiento WhatsApp.",
    keywords: [
      "nueva cita",
      "agendar cita",
      "crear cita",
      "combo",
      "duracion",
      "reducir duracion",
      "citas simultaneas",
      "fuera de horario",
      "consentimiento whatsapp",
      "comision 40+2",
      "anticipo",
      "anticipo cita",
      "anticipo paso 4",
      "saldo restante",
      "no me deja guardar cita",
      "agendar",
    ],
    prerrequisitos:
      "Tener rol *Propietaria*, *Administradora* o *Recepción* (el rol *Especialista* no puede crear citas).",
    preguntas_diagnosticas:
      "¿La cita es de un solo bloque o la vas a partir en varias partes? ¿Ya tienes creada a la clienta y va a dejar algún anticipo?",
    pasos_detallados:
      "1. En *Agenda* (`/`), haz clic en *Nueva Cita* (`+`) arriba a la derecha, o haz clic directo en un espacio vacío de una especialista en la vista *Día*.\n" +
      "2. *PASO 1 — Clienta:*\n" +
      "   • Elige una existente en *Seleccionar clienta* (puedes filtrar escribiendo en *Filtrar lista (opcional)*).\n" +
      "   • O toca *+ Nueva clienta*, escribe *Nombre de la clienta* y *Teléfono WhatsApp*, y pulsa *Guardar y seleccionar*.\n" +
      "3. *PASO 2 — Procedimiento / Ficha técnica:*\n" +
      "   • Elige un procedimiento en *-- Selecciona un procedimiento --* (puedes agregar varios para armar un combo).\n" +
      "   • *(Solo en combos de 2+ servicios)* Aparece *Duración de la cita* por si necesitas reducir la duración total del combo.\n" +
      "   • Opcionalmente elige *Tiempo extra en agenda (opcional)* o marca *Permitir hora fuera de horario de entrada*.\n" +
      "4. *PASO 3 — Día, especialista y horario:*\n" +
      "   • *(Opcional)* Marca *Permitir citas simultáneas* si necesitas sobreagendar en un horario ya ocupado.\n" +
      "   • Elige *Fecha de la cita* (o botones rápidos *Hoy*, *Mañana*, *+2d*) y *Comisionista / Especialista* (*Cualquier niña disponible* o una puntual).\n" +
      "   • Selecciona la *Hora de inicio* en los cupos disponibles y la(s) especialista(s) en *Niña que atenderá* (o *Elige N niñas* si requiere 2).\n" +
      "5. *PASO 4 — Pago, estado y confirmación WhatsApp:*\n" +
      "   • *Forma de pago* (por defecto *Por definir*).\n" +
      "   • *Anticipo* (opcional, campo numérico limpio sin placeholder): si la clienta dejó anticipo, digita el monto en pesos. Al escribirlo, debajo aparece automáticamente en verde *Saldo restante: $XX.XXX* en tiempo real (y si la cita está dividida en partes aclara *· Se registra únicamente en Parte 1*). No puede superar el total del procedimiento ni ser negativo.\n" +
      "   • *Estado inicial de la cita* (*Agendada* para que envíe recordatorio 24h, o *Ya confirmada*).\n" +
      "   • *Comisión por este procedimiento (opcional)* (ej. `45000` o formato suma `40+2` = `$42.000`) y *Nota / Ficha técnica (opcional)*.\n" +
      "   • Revisa la casilla de autorización de WhatsApp.\n" +
      "6. Haz clic en *Guardar Cita*. Verás la tarjeta *¡Cita agendada! ✨* con el estado real del envío de confirmación por WhatsApp a la clienta y a la especialista, y en la Agenda la cita mostrará el badge *Anticipo $XX.XXX* si registraste uno.",
    campos_formulario: [
      {
        campo: "Seleccionar clienta / + Nueva clienta",
        tipo: "select o creación rápida",
        obligatorio: true,
        valor_defecto: "",
        nota: "Si creas nueva, exige Nombre y Teléfono WhatsApp.",
      },
      {
        campo: "Procedimiento / Ficha técnica",
        tipo: "select múltiple",
        obligatorio: true,
        valor_defecto: "",
        nota: "Cada procedimiento puede agregarse 1 vez aquí (para cantidades ×2 se usa Editar cita).",
      },
      {
        campo: "Duración de la cita",
        tipo: "select",
        obligatorio: false,
        valor_defecto: "Suma de procedimientos",
        nota: "Solo aparece si hay 2 o más procedimientos.",
      },
      {
        campo: "Permitir hora fuera de horario / Permitir citas simultáneas",
        tipo: "checkboxes",
        obligatorio: false,
        valor_defecto: "Desmarcados",
        nota: "Activar si necesitas forzar fuera de horario o sobreagendar.",
      },
      {
        campo: "Fecha / Especialista / Hora de inicio",
        tipo: "date + selects",
        obligatorio: true,
        valor_defecto: "Fecha actual",
        nota: "Calcula disponibilidad real en vivo.",
      },
      {
        campo: "Forma de pago / Estado inicial",
        tipo: "selects",
        obligatorio: false,
        valor_defecto: "Por definir / Agendada",
        nota: "'Agendada' programa recordatorio automático.",
      },
      {
        campo: "Anticipo (Paso 4)",
        tipo: "número (min 0, sin placeholder)",
        obligatorio: false,
        valor_defecto: "Vacío (0)",
        nota: "Calcula 'Saldo restante' en vivo; no puede superar el total ni ser negativo. Es informativo para la agenda (el dinero real/devolución se gestiona en SoftCreate POS).",
      },
      {
        campo: "Comisión (opcional)",
        tipo: "texto (ej. 45000 o 40+2)",
        obligatorio: false,
        valor_defecto: "Regla automática",
        nota: "Números menores a 1000 en sumas se multiplican por 1.000.",
      },
    ],
    trampas_y_errores:
      "• *El botón 'Guardar Cita' aparece deshabilitado:* Mira el texto a la izquierda del botón en el pie del modal — ahí te dice exactamente qué falta (ej. *Elige o crea la clienta*, *Elige el procedimiento*, *Elige un horario*, o si el *Anticipo* supera el valor total de la cita).\n" +
      "• *El anticipo en SoftBook es informativo para la agenda:* Para registrar la entrada real del dinero en caja, devolverlo o aplicarlo como saldo a favor al facturar, gestiónalo también en *SoftCreate POS* (*Vender → Anticipos*).\n" +
      "• *No salen horas disponibles:* Verifica si el salón está cerrado ese día en *Ajustes*, si la especialista tiene *Día libre* / *Almuerzo fijado*, o si la duración del combo excede la *Salida máx.* (puedes marcar *Permitir hora fuera de horario* o *Permitir citas simultáneas* si corresponde).\n" +
      "• *No puedo marcar la casilla de WhatsApp:* La clienta no tiene teléfono guardado; agrégaselo en *Clientas*.",
    preguntas_frecuentes:
      "• *¿La clienta recibe WhatsApp apenas guardo la cita?* Sí, si tiene teléfono, casilla de WhatsApp autorizada y tu canal está Activo en *WhatsApp* (además, la especialista también recibe aviso).",
    prioridad: 9,
  },
  {
    slug: "softbook-citas-divididas",
    sistema: "SoftBook",
    modulo: "Agenda - Partir Procedimiento en Partes",
    ruta_app: "/",
    titulo:
      "Cómo partir un procedimiento largo en 2 a 4 partes (mañana/tarde o días distintos) sin duplicar el cobro ni el anticipo",
    resumen:
      "Opción 'Partir procedimiento en partes' dentro de Agendar nueva cita: divide un tratamiento de >= 30 min en 2, 3 o 4 bloques cronológicos (mismo día o días distintos) registrando tanto el cobro total como el anticipo 1 sola vez en la Parte 1.",
    keywords: [
      "partir cita",
      "partir procedimiento",
      "cita dividida",
      "partes",
      "parte 1",
      "parte 2",
      "dos dias",
      "mañana y tarde",
      "split",
      "mitad y mitad",
      "anticipo cita dividida",
    ],
    prerrequisitos:
      "La duración total del procedimiento seleccionado debe ser de al menos **30 minutos**.",
    preguntas_diagnosticas:
      "¿En cuántas partes quieres dividir el procedimiento (2, 3 o 4) y van a ser el mismo día o en días distintos?",
    pasos_detallados:
      "1. Abre *Nueva Cita* (`+`), elige clienta y el procedimiento (o combo).\n" +
      "2. En el Paso 2, marca la casilla *Partir procedimiento en partes (ej. mañana y tarde)*.\n" +
      "3. El sistema divide automáticamente en 2 partes (puedes pulsar *+ Agregar parte* hasta 4 partes, *Quitar* o *Mitad y mitad*).\n" +
      "4. En cada tarjeta (*Parte 1 de N*, *Parte 2 de N*...):\n" +
      "   • Elige *Fecha*, *Duración de esta parte* (las partes deben sumar exactamente la duración total), *Especialista*, *Tiempo extra* y *Hora de inicio*.\n" +
      "   • Cada parte solo deja elegir horarios **posteriores** al fin de la parte anterior.\n" +
      "5. En el Paso 4 completa forma de pago, *Anticipo* (si aplica), estado y haz clic en *Guardar en N partes*.\n" +
      "• Tanto el valor total como el *Anticipo* quedan registrados **ÚNICAMENTE en la Parte 1** (las Partes 2 a 4 quedan en `$0 · Cobro en Parte 1` y `paid_amount = 0` para jamás duplicar ingresos ni anticipos) y la clienta recibe 1 solo mensaje unificado con las horas de cada parte.",
    campos_formulario: [
      {
        campo: "Partir procedimiento en partes",
        tipo: "checkbox",
        obligatorio: false,
        valor_defecto: "OFF",
        nota: "Visible cuando duración >= 30 min.",
      },
      {
        campo: "Duración / Fecha / Especialista / Hora por cada parte",
        tipo: "tarjetas por parte (2 a 4)",
        obligatorio: true,
        valor_defecto: "División equitativa",
        nota: "La suma de duraciones debe coincidir con el total y respetar orden cronológico.",
      },
      {
        campo: "Anticipo (Paso 4)",
        tipo: "número (sin placeholder)",
        obligatorio: false,
        valor_defecto: "Vacío (0)",
        nota: "En citas divididas se registra únicamente en Parte 1 para no duplicar.",
      },
    ],
    trampas_y_errores:
      "• *Error 'Las partes del procedimiento no pueden cruzarse en horario':* La Parte 2 (o siguiente) debe iniciar después de que termine la parte anterior (incluyendo tiempo extra).\n" +
      "• *'¿Por qué la Parte 2 sale en $0 y no deja editar anticipo?':* Es a propósito para no cobrar ni sumar anticipos doble; desde el detalle de la Parte 2 tienes el botón *Ir a Parte 1 (cobro)* donde se gestiona el anticipo y cobro completo.\n" +
      "• *Al cancelar cualquier parte de una cita dividida con anticipo:* El sistema detecta el anticipo de la Parte 1 y muestra el modal de alerta con el monto exacto para gestionarlo en el POS.",
    preguntas_frecuentes:
      "• *¿Pueden atender especialistas distintas la Parte 1 y la Parte 2?* Sí, cada parte tiene su propio selector de especialista.",
    prioridad: 7,
  },
  {
    slug: "softbook-detalle-editar-reprogramar-cancelar",
    sistema: "SoftBook",
    modulo:
      "Agenda - Detalle, Editar, Anticipos, Reprogramar, Cancelar y No Asistió",
    ruta_app: "/",
    titulo:
      "Cómo gestionar una cita existente: confirmar, editar servicios/especialista, anticipo, tiempo extra, reprogramar, cancelar con alerta de anticipo y reintentar WhatsApp",
    resumen:
      "Todas las acciones al hacer clic sobre una cita en la Agenda (`AppointmentDetailModal`, `EditAppointmentServicesModal`, `RescheduleModal`, `BookingReceipt`), incluyendo gestión de Anticipo y el aviso obligatorio con el monto al cancelar o marcar No asistió una cita con anticipo.",
    keywords: [
      "detalle cita",
      "editar cita",
      "cambiar especialista",
      "agregar servicio",
      "tiempo extra",
      "abono cita",
      "anticipo",
      "editar anticipo",
      "cancelar con anticipo",
      "devolucion anticipo softbook",
      "reprogramar",
      "mover cita",
      "cancelar cita",
      "no asistio",
      "confirmar cita",
      "reintentar confirmacion",
      "editar comision",
    ],
    prerrequisitos:
      "Rol *Propietaria*, *Administradora* o *Recepción* y que la cita no esté cerrada (`Completada`, `Cancelada` o `No asistió`).",
    preguntas_diagnosticas:
      "¿Qué quieres hacer con esa cita: confirmarla, cambiarle la fecha/hora (reprogramar), agregarle otro procedimiento, cambiar de especialista, registrar/editar el anticipo o cancelarla?",
    pasos_detallados:
      "Haz clic sobre cualquier tarjeta de cita en la Agenda para abrir *Detalle de la cita*:\n\n" +
      "• *Confirmar cita:* botón *Confirmar* abajo a la derecha (solo si aún está *Agendada*; avisa a las especialistas por WhatsApp).\n" +
      "• *Editar servicios, cantidades (×2), especialista o notas:* botón *Editar cita* (o *Editar / + Agregar* o *Cambiar*): permite sumar servicios adicionales (incluso repetir uno ya incluido en *Ya incluidos*), crear uno nuevo rápido (*Crear nuevo en catálogo*), ajustar duración en combos o cambiar especialista (notifica por WhatsApp a especialista saliente, entrante y clienta).\n" +
      "• *Editar comisión de una especialista:* haz clic en el ícono de *lápiz* (`✏️`) al lado del valor de comisión → escribe el monto (ej. `45000` o `40+2`) → *OK* (no disponible si ya está marcada como Pagada).\n" +
      "• *Tiempo extra en agenda:* en la tarjeta *Tiempo extra en agenda*, elige los minutos en el desplegable y haz clic en *Aplicar*.\n" +
      "• *Registrar o editar un Anticipo:* en la tarjeta *Anticipo* (disponible en citas normales o en Parte 1 de citas divididas), haz clic en *+ Anticipo* (o *Editar anticipo*) → escribe el valor del anticipo (no puede superar el total), elige el método (por defecto *Nequi*) y *Referencia Nequi / comprobante (opcional)* → clic en *Guardar anticipo*. Muestra *Anticipo: $X · Saldo: $Y* y actualiza el badge en la Agenda.\n" +
      "• *Reprogramar fecha/hora:* clic en *Reprogramar* → elige nueva fecha (o *Hoy*/*Mañana*), marca opcionalmente *Fuera de horario* o *Permitir citas simultáneas*, selecciona *Nueva hora de inicio*, especialista y *Motivo del cambio* → *Guardar nuevo horario*.\n" +
      "• *Cancelar cita o marcar No asistió:* botones rojos *Cancelar cita* o *No asistió*.\n" +
      "  - **SI LA CITA TIENE ANTICIPO REGISTRADO (`paid_amount > 0`, incluso en Parte 1 de cita dividida):** se abre un modal de aviso (*Confirmar cancelación con anticipo* o *Esta cita tiene un anticipo registrado*) mostrando el **monto exacto del anticipo** y recordando gestionar la **devolución** o conservar el **saldo a favor** directamente en **SoftCreate POS** (*Sistema_Ventas*), con botones *Volver* y *Sí, cancelar cita* / *Sí, marcar No asistió*.\n" +
      "  - **SI LA CITA NO TIENE ANTICIPO:** se ejecuta de inmediato sin modal de confirmación (y *No asistió* suma al contador de inasistencias de la clienta).\n" +
      "• *Estado del WhatsApp de confirmación:* abajo aparece el acuse (*aceptó*, *entregado*, *leído*, *falló*). Solo si falló sin `meta_message_id` y la cita sigue futura en el mismo horario, aparece *Reintentar confirmación*.",
    campos_formulario: [
      {
        campo: "Valor del anticipo / Método / Referencia (Anticipo)",
        tipo: "número / select / texto",
        obligatorio: false,
        valor_defecto: "Nequi",
        nota: "Registra el anticipo informativo en la agenda y calcula el saldo restante.",
      },
      {
        campo: "Nueva fecha / Nueva hora de inicio / Motivo (Reprogramar)",
        tipo: "date / select / select",
        obligatorio: true,
        valor_defecto: "Clienta pidió cambiar de hora",
        nota: "Notifica a especialistas por WhatsApp.",
      },
    ],
    trampas_y_errores:
      "• ⚠️ *'Cancelar cita' y 'No asistió' solo piden confirmación si la cita tiene anticipo:* Si la cita NO tiene anticipo se cancela al instante; si SÍ tiene anticipo abre la alerta con el monto para recordarte gestionarlo en *SoftCreate POS* (*Vender → Anticipos*).\n" +
      "• *Cancelar en SoftBook NO devuelve dinero automáticamente en el POS:* En SoftBook el anticipo es informativo para la agenda; si la clienta pide reembolso ve a *SoftCreate POS → Vender → Anticipos → Devolver anticipo*, y si lo deja para otra cita no registres devolución para mantener su saldo a favor.\n" +
      "• *No me deja cambiar de especialista al editar cita:* Hay 2 razones: (1) la cita tiene un *Relevo* activo (debes pulsar primero *Quitar relevo* en el detalle), o (2) esa especialista ya tiene su comisión marcada como *Pagada*.\n" +
      "• *Error de cruce al agregar más servicios (`EXTEND_SERVICES_CONFLICT`):* La nueva duración choca con otra cita o con el almuerzo fijado; en el aviso amarillo puedes pulsar *Mantener horario actual* si quieres agregar el servicio sin alargar el bloque.\n" +
      "• *Al reprogramar desde la app:* Se avisa a las especialistas por WhatsApp, pero el acuse de confirmación inicial queda con la nota *'Este envío corresponde al horario anterior'*.",
    preguntas_frecuentes:
      "• *¿Cómo cobro y finalizo la cita cuando termina?* Desde el mismo *Detalle de la cita*, haz clic en el botón principal *Completar y cobrar* abajo a la derecha.",
    prioridad: 9,
  },
  {
    slug: "softbook-finalizar-cobrar-cita",
    sistema: "SoftBook",
    modulo: "Agenda - Completar Cita y Registrar Pago",
    ruta_app: "/",
    titulo:
      "Cómo completar una cita y registrar el pago final (Finalizar y cobrar)",
    resumen:
      "Modal 'Completar cita y registrar pago' (`FinalizeModal`): muestra Anticipo previo y Saldo pendiente, estados Pagado completo, Anticipo / Pago parcial, Pendiente o Cortesía/Pauta, 8 métodos de pago, comprobante Nequi y acceso directo a agregar procedimientos extra.",
    keywords: [
      "completar cita",
      "finalizar cita",
      "cobrar cita",
      "pagar cita",
      "registrar pago",
      "pagado completo",
      "anticipo pago parcial",
      "abonado",
      "cortesia",
      "pauta",
      "comprobante nequi",
    ],
    prerrequisitos:
      "Abrir el detalle de una cita activa en Agenda (rol distinto a Especialista).",
    preguntas_diagnosticas:
      "¿La clienta pagó completo, dejó solo un anticipo/pago parcial, quedó pendiente o fue cortesía? ¿Agregó algún procedimiento extra durante la cita?",
    pasos_detallados:
      "1. Haz clic sobre la cita en la Agenda → clic en el botón principal *Completar y cobrar* abajo a la derecha.\n" +
      "2. Arriba verás el resumen del procedimiento (y si ya tenía anticipo previo, aparece en verde *Anticipo previo: $X · Saldo pendiente: $Y*). Si la clienta se hizo algo adicional al final, toca el enlace *¿Se agregó otro procedimiento? Editar* para añadirlo antes de cobrar y volver automáticamente aquí.\n" +
      "3. Configura el pago:\n" +
      "   • *Estado del pago:* elige *Pagado completo* (por defecto), *Anticipo / Pago parcial* (te muestra *Monto total de anticipo (COP)*), *Pendiente* o *Cortesía / Pauta*.\n" +
      "   • *Forma de pago:* elige entre *Nequi*, *Efectivo*, *Crédito*, *Transferencia*, *Daviplata*, *Tarjeta*, *Descuento* o *Pauta*.\n" +
      "   • *(Opcional)* Escribe *Comprobante o referencia Nequi* y *Nota final*.\n" +
      "4. Haz clic en *Confirmar finalización*. La cita pasa a *Completada* (morado) y se actualiza el Resumen de caja y Comisiones.",
    campos_formulario: [
      {
        campo: "Estado del pago",
        tipo: "select",
        obligatorio: true,
        valor_defecto: "Pagado completo",
        nota: "Pagado completo, Anticipo / Pago parcial, Pendiente, Cortesía / Pauta.",
      },
      {
        campo: "Forma de pago",
        tipo: "select",
        obligatorio: true,
        valor_defecto: "Método de la cita o Nequi",
        nota: "8 métodos disponibles.",
      },
      {
        campo: "Monto total de anticipo (solo si Estado = Anticipo / Pago parcial)",
        tipo: "número",
        obligatorio: false,
        valor_defecto: "Anticipo previo",
        nota: "¡Escribir el valor total recibido; si queda vacío guarda $0!",
      },
      {
        campo: "Comprobante o referencia Nequi / Nota final",
        tipo: "textos",
        obligatorio: false,
        valor_defecto: "",
        nota: "Opcionales.",
      },
    ],
    trampas_y_errores:
      "• *Dejar vacío 'Monto total de anticipo' cuando eliges 'Anticipo / Pago parcial':* El modal no bloquea el envío y guardaría `$0` recibido. Escribe siempre el monto real recibido.",
    preguntas_frecuentes:
      "• *¿Si ya tenía un anticipo previo y ahora paga el saldo restante, qué debo elegir?* Deja *Estado del pago* en *Pagado completo* — el sistema registra automáticamente el total pagado completo.",
    prioridad: 8,
  },
  {
    slug: "softbook-relevo-entregar-cita",
    sistema: "SoftBook",
    modulo: "Agenda - Relevo / Entregar Procedimiento",
    ruta_app: "/",
    titulo:
      "Cómo hacer un Relevo (entregar el tramo final de una cita a otra especialista) y cómo quitarlo",
    resumen:
      "Modal 'Relevo / Entregar procedimiento' (`HandoffModal`): libera a la primera especialista desde una hora exacta y asigna el tramo final a otra (con opción de empalme/superposición y comisiones separadas).",
    keywords: [
      "relevo",
      "entregar procedimiento",
      "pasar clienta",
      "terminar procedimiento",
      "empalme",
      "superposicion",
      "quitar relevo",
      "dividir comision",
    ],
    prerrequisitos:
      "1) Tener al menos **2 especialistas activas**.\n2) Que la cita dure al menos **30 minutos**.\n3) Rol distinto a Especialista.",
    preguntas_diagnosticas:
      "¿Ya tienes abierta la cita en *Detalle de la cita*? ¿Quién entrega, quién termina y desde qué hora?",
    pasos_detallados:
      "REGISTRAR UN RELEVO:\n" +
      "1. Haz clic sobre la cita en la Agenda → haz clic en el botón *Relevo / Entregar* (ícono de flechas cruzadas).\n" +
      "2. Elige *Quién entrega* y *Quién recibe / termina*.\n" +
      "3. En *¿Desde qué hora toma el relevo?*, selecciona la hora (en pasos de 15 minutos).\n" +
      "4. Revisa la casilla *Permitir empalme / superposición* (viene marcada por defecto para permitir que quien recibe termine la cita aunque tenga otra en su columna).\n" +
      "5. *(Opcional)* Ajusta *Comisión* de quien entrega y de quien recibe (acepta formato `35+2`) y escribe *Nota del relevo*.\n" +
      "6. Haz clic en *Confirmar relevo*. La primera especialista queda libre desde esa hora y el tramo final aparece en la columna de quien recibe con etiqueta `Relevo ·`.\n\n" +
      "QUITAR UN RELEVO:\n" +
      "• Abre *Detalle de la cita* → en la tarjeta *Especialistas, tramos y comisión*, haz clic en *Quitar relevo* en la fila de la especialista que recibió.",
    campos_formulario: [
      {
        campo: "Quién entrega / Quién recibe",
        tipo: "selects",
        obligatorio: true,
        valor_defecto: "Asignada / 1ra disponible",
        nota: "Requiere >= 2 especialistas activas.",
      },
      {
        campo: "¿Desde qué hora toma el relevo?",
        tipo: "select (cada 15 min)",
        obligatorio: true,
        valor_defecto: "1 hora antes del fin",
        nota: "Libera a la primera desde esa hora.",
      },
      {
        campo: "Permitir empalme / superposición",
        tipo: "checkbox",
        obligatorio: false,
        valor_defecto: "Marcado (ON)",
        nota: "Si se desmarca, bloquea el relevo si quien recibe ya tiene cita.",
      },
      {
        campo: "Comisión entrega / recibe / Nota",
        tipo: "textos",
        obligatorio: false,
        valor_defecto: "Comisión actual / $0",
        nota: "Admite formato 35+2.",
      },
    ],
    trampas_y_errores:
      "• *No aparece el botón 'Relevo / Entregar':* Solo aparece cuando hay al menos 2 trabajadoras en el salón y la cita no está cerrada.\n" +
      "• *'Esta cita es muy corta':* No se puede hacer relevo en citas de menos de 30 minutos.\n" +
      "• *Mientras hay un relevo activo no puedes cambiar de especialista desde Editar cita:* Debes pulsar primero *Quitar relevo*.",
    preguntas_frecuentes:
      "• *¿Cómo se ven las comisiones de un relevo?* Cada especialista ve su propia línea y valor en *Servicios y Equipo → Comisiones* (la de quien recibe sale con etiqueta *Relevo*).",
    prioridad: 7,
  },
  {
    slug: "softbook-almuerzos-dias-libres",
    sistema: "SoftBook",
    modulo: "Agenda y Equipo - Almuerzo Dinámico y Días Libres / Medio Día",
    ruta_app: "/",
    titulo:
      "Cómo gestionar el almuerzo de una especialista y registrar días libres, medio día o bloqueos de horas",
    resumen:
      "Uso de LunchModal (fijar hora, liberar hoy, volver a dinámico) y TimeOffModal (Día libre completo, Medio día/Parcial con atajos, Bloquear unas horas y detección de conflictos con citas ya agendadas).",
    keywords: [
      "almuerzo",
      "hora almuerzo",
      "liberar almuerzo",
      "almuerzo dinamico",
      "dia libre",
      "medio dia",
      "bloquear horas",
      "ausencia",
      "permiso",
      "vacaciones",
      "no trabaja",
      "quitar dia libre",
    ],
    prerrequisitos:
      "Rol *Propietaria*, *Administradora* o *Recepción* (o la propia especialista escribiéndole a Sofía por WhatsApp).",
    preguntas_diagnosticas:
      "¿Quieres ajustar la hora de almuerzo de hoy o registrar un día libre / medio día / bloqueo de unas horas para una especialista?",
    pasos_detallados:
      "A) GESTIONAR ALMUERZO DE HOY (`LunchModal`):\n" +
      "1. En la *Agenda* (vista *Día*), en el encabezado de la columna de la especialista, haz clic en el ícono de *cubiertos* (`🍽️`) o haz clic sobre el bloque amarillo de almuerzo.\n" +
      "2. Opciones disponibles:\n" +
      "   • *Fijar hora exacta:* elige *Hora de inicio del almuerzo* (10am–6pm cada 15 min), *Duración* (30m a 1h 30m), nota opcional y haz clic en *Fijar esta hora*.\n" +
      "   • *Liberar espacio hoy:* haz clic en *Liberar hoy (ya comió / tiempo de pose)* para abrir ese hueco en la agenda.\n" +
      "   • *Volver a dinámico:* haz clic en *Volver a dinámico* (el almuerzo nunca corta citas largas; se corre solo al terminar).\n\n" +
      "B) REGISTRAR DÍA LIBRE, MEDIO DÍA O BLOQUEO DE HORAS (`TimeOffModal`):\n" +
      "1. Puedes abrirlo desde *Agenda* (ícono de *calendario tachado* en el encabezado de la especialista) O desde *Servicios y Equipo → Trabajadoras* → botón *Días libres*.\n" +
      "2. Elige la *Fecha* y el *Tipo de novedad*:\n" +
      "   • *Día libre completo:* no atiende en todo el día (también bloquea valoraciones capilares).\n" +
      "   • *Medio día / Parcial:* solo atiende en un horario; trae 3 botones rápidos (*Solo mañana 8am–1pm*, *Solo tarde 1pm–6pm*, *Hasta las 2pm*) o elige *Disponible desde* y *Disponible hasta*.\n" +
      "   • *Bloquear unas horas:* para una cita médica o diligencia; elige *Bloqueado desde* y *Bloqueado hasta*.\n" +
      "3. *(Opcional)* Escribe el *Motivo* y haz clic en *Guardar bloqueo*.\n" +
      "4. *Para quitar un día libre ya guardado:* en la parte inferior del mismo modal (*Próximos días libres y horarios parciales*), haz clic en el *basurero* (`🗑️`) de esa fecha.",
    campos_formulario: [
      {
        campo: "Hora de inicio / Duración / Nota (Almuerzo)",
        tipo: "selects + texto",
        obligatorio: false,
        valor_defecto: "12:00 / 60 min",
        nota: "Modo dinámico se configura por defecto en el perfil de la trabajadora.",
      },
      {
        campo: "Fecha / Tipo de novedad (Días libres)",
        tipo: "date + 3 tarjetas",
        obligatorio: true,
        valor_defecto: "Hoy / Día libre completo",
        nota: "En parcial o bloqueado, hora fin debe ser mayor a hora inicio.",
      },
    ],
    trampas_y_errores:
      "• *Si ya había citas agendadas ese día libre:* El bloqueo SÍ se guarda, pero las citas existentes **NO se cancelan solas** — sale una alerta amarilla listando las citas en conflicto para que recepción las reprograme o reasigne.\n" +
      "• *Almuerzo fijado manualmente bloquea citas:* Si fijas manualmente el almuerzo, el sistema no dejará agendar ni extender citas sobre esa hora.",
    preguntas_frecuentes:
      "• *¿Las estilistas pueden reportar su propio día libre sin entrar al sistema?* Sí, le pueden escribir directo a Sofía por WhatsApp (ej. 'el viernes tengo día libre' o 'mañana solo trabajo en la mañana') y queda marcado con la etiqueta `WhatsApp`.",
    prioridad: 7,
  },
  {
    slug: "softbook-lista-espera-reconfirmacion",
    sistema: "SoftBook",
    modulo: "Agenda - Lista de Espera y Reconfirmación 24h",
    ruta_app: "/",
    titulo:
      "Cómo usar la Lista de Espera, agendar un cupo liberado y usar el panel Reconfirmar mañana",
    resumen:
      "Gestión de lista de espera (`WaitlistModal`, `WaitlistConvertModal`, banner 'Cupo liberado') y panel 'Reconfirmación 24h — Citas de mañana' desde la barra lateral de Agenda.",
    keywords: [
      "lista de espera",
      "cupo liberado",
      "reconfirmar",
      "reconfirmacion",
      "citas de manana",
      "espera",
      "anotar cliente",
      "cancelaron cupo",
    ],
    prerrequisitos: "Rol *Propietaria*, *Administradora* o *Recepción*.",
    preguntas_diagnosticas:
      "¿Quieres anotar a una clienta en lista de espera, agendar un cupo que se liberó o revisar las reconfirmaciones de mañana?",
    pasos_detallados:
      "A) LISTA DE ESPERA:\n" +
      "1. En la barra lateral izquierda de *Agenda*, abajo en *Herramientas*, haz clic en *Lista de espera*.\n" +
      "2. Para anotar a alguien: cambia a la pestaña *+ Anotar cliente* → elige clienta (o *+ Crear cliente rápido*), elige *Servicio* (obligatorio), *Fecha deseada* (obligatorio), *Franja preferida* (*Cualquier hora*, *Mañana*, *Tarde*), *Trabajadora (opcional)* y *Nota* → *Guardar en lista de espera*.\n" +
      "3. Cuando se cancele una cita compatible, aparecerá arriba de la Agenda el banner *Cupo liberado · Lista de espera* (o puedes entrar a la pestaña *En espera*) con:\n" +
      "   • *WhatsApp:* abre chat directo con el mensaje listo avisando del cupo.\n" +
      "   • *Agendar / Agendar cupo:* abre los horarios libres reales de ese día → elige la hora → *Confirmar y agendar*.\n" +
      "   • *X:* quitar de lista de espera.\n\n" +
      "B) PANEL RECONFIRMAR MAÑANA (24h):\n" +
      "1. Si hay citas de mañana pendientes, haz clic en la tarjeta *Mañana 24h*, en la campana superior o en *Reconfirmar mañana* en *Herramientas*.\n" +
      "2. Verás el estado del recordatorio automático (*Recordatorio entregado*, *enviado*, *falló*, *pendiente*), botón verde *Abrir WhatsApp* y botón *Confirmar* (marca confirmada y avisa a la especialista).",
    campos_formulario: [
      {
        campo: "Cliente / Servicio / Fecha deseada (Lista de espera)",
        tipo: "selects + date",
        obligatorio: true,
        valor_defecto: "Hoy",
        nota: "Todos obligatorios.",
      },
      {
        campo: "Franja preferida / Trabajadora / Nota",
        tipo: "selects + texto",
        obligatorio: false,
        valor_defecto: "Cualquier hora / Cualquiera",
        nota: "Opcionales.",
      },
    ],
    trampas_y_errores:
      "• *'No me aparece el botón Reconfirmar mañana':* Solo se muestra cuando existen citas programadas para mañana que aún están en estado *Agendada* (sin confirmar).",
    preguntas_frecuentes:
      "• *¿Si le doy clic a WhatsApp desde lista de espera se agenda sola?* No, eso solo abre WhatsApp con el mensaje listo y la marca contactada; cuando la clienta acepte, dale clic a *Agendar*.",
    prioridad: 6,
  },
  {
    slug: "softbook-excel-csv",
    sistema: "SoftBook",
    modulo: "Agenda - Importar y Exportar Excel / CSV",
    ruta_app: "/",
    titulo:
      "Cómo exportar citas a Excel (.xlsx) o CSV e importar una planilla a SoftBook",
    resumen:
      "Modal 'Excel y CSV' desde la barra lateral de Agenda ('Importar / Exportar Excel'): exportación de las citas visibles en 12 columnas e importación con validación de encabezados, duplicados y conflictos.",
    keywords: [
      "excel",
      "csv",
      "exportar",
      "importar",
      "descargar agenda",
      "planilla",
      "subir excel",
      "hoja de calculo",
      "duplicadas",
    ],
    prerrequisitos:
      "Para importar, los servicios y trabajadoras nombrados en el archivo ya deben existir activos en *Servicios y Equipo*.",
    preguntas_diagnosticas:
      "¿Quieres descargar/exportar tus citas a Excel o subir una planilla existente a SoftBook?",
    pasos_detallados:
      "1. En la barra lateral izquierda de *Agenda*, abajo en *Herramientas*, haz clic en *Importar / Exportar Excel*.\n" +
      "2. *Exportar citas* (pestaña 1): descarga las citas actualmente cargadas en tu vista de Agenda en `.xlsx` (`softbook-citas.xlsx`) o `.csv` con 12 columnas: *Fecha, Hora, Cliente, Teléfono, Servicios, Trabajadoras, Estado, Pago, Método de pago, Valor, Comisión, Notas*.\n" +
      "3. *Importar CSV / Excel* (pestaña 2):\n" +
      "   • Sube tu archivo `.xlsx` o `.csv` (acepta encabezados flexibles como *Fecha, Hora, Clienta/Cliente, Teléfono/WhatsApp, Servicio/Procedimiento, Comisionista/Trabajadora, Forma de pago, Notas*).\n" +
      "   • Revisa el resumen de vista previa: *Válidas*, *Duplicadas* y *Con error* (pasa el cursor por el error para ver detalle: fecha/hora inválida, falta cliente, servicio o trabajadora no encontrada).\n" +
      "   • Confirma la importación; las filas que choquen con horarios ya ocupados se omiten automáticamente y el aviso final te dice cuántas entraron.",
    campos_formulario: [
      {
        campo: "Archivo .xlsx o .csv",
        tipo: "file",
        obligatorio: true,
        valor_defecto: "",
        nota: "Debe tener al menos 1 fila de encabezado y 1 fila de datos.",
      },
    ],
    trampas_y_errores:
      "• *'Me salen filas Con error: Servicio no encontrado o Trabajadora no encontrada':* El texto de la columna debe coincidir con el nombre de un servicio/trabajadora **activa** en *Servicios y Equipo*.\n" +
      "• *'Botón de exportar deshabilitado':* No hay citas visibles en el rango/filtro actual de tu Agenda.",
    preguntas_frecuentes:
      "• *¿Qué formato de fecha y hora acepta al importar?* Fechas `YYYY-MM-DD`, `DD/MM/YYYY` o `15-ene`, y horas en formato 24h (`14:30`) o 12h (`2:30 p.m.`).",
    prioridad: 5,
  },
  {
    slug: "softbook-clientas",
    sistema: "SoftBook",
    modulo: "Clientas",
    ruta_app: "/clientes",
    titulo:
      "Cómo crear, buscar, editar Clientas y ver su historial de citas e inasistencias",
    resumen:
      "Directorio en `/clientes` (título 'Clientes'): búsqueda por nombre/celular/notas, paginación de 25 en 25, creación/edición con autorización de WhatsApp y modal Historial con últimas 40 citas.",
    keywords: [
      "clientas",
      "clientes softbook",
      "nueva clienta",
      "editar clienta",
      "historial clienta",
      "inasistencias",
      "no show",
      "autorizar whatsapp",
      "consentimiento",
    ],
    prerrequisitos:
      "Para crear o editar se requiere rol *Propietaria*, *Administradora* o *Recepción* (las *Especialistas* solo ven lista e *Historial*).",
    preguntas_diagnosticas:
      "¿Quieres registrar una clienta nueva, editar su teléfono/autorización de WhatsApp o revisar su historial de visitas?",
    pasos_detallados:
      "1. Haz clic en *Clientas* (`/clientes`) en el menú superior/inferior.\n" +
      "2. *Buscar:* escribe en *Buscar por nombre, celular o nota...* (usa *Anterior* / *Siguiente* si hay más de 25).\n" +
      "3. *Crear clienta:* clic en *Nuevo cliente* arriba a la derecha → llena:\n" +
      "   • *Nombre completo* (OBLIGATORIO)\n" +
      "   • *Celular (WhatsApp)* (opcional, se normaliza a `+57...`)\n" +
      "   • *Correo (opcional)* y *Notas y preferencias* (alergias, ficha técnica)\n" +
      "   • Switch *Autoriza recordatorios por WhatsApp* (viene encendido por defecto)\n" +
      "   → clic en *Guardar*.\n" +
      "4. *Editar:* clic en el ícono de *lápiz* (`✏️`) en la fila de la clienta.\n" +
      "5. *Ver historial:* clic en el botón *Historial* → muestra teléfono, notas, total de inasistencias (*no_show*) y las últimas 40 citas con estado y valor.",
    campos_formulario: [
      {
        campo: "Nombre completo",
        tipo: "texto",
        obligatorio: true,
        valor_defecto: "",
        nota: "Obligatorio.",
      },
      {
        campo: "Celular (WhatsApp)",
        tipo: "tel",
        obligatorio: false,
        valor_defecto: "",
        nota: "Único por negocio; se guarda en formato +57.",
      },
      {
        campo: "Correo (opcional) / Notas y preferencias",
        tipo: "email / textarea",
        obligatorio: false,
        valor_defecto: "",
        nota: "Opcionales.",
      },
      {
        campo: "Autoriza recordatorios por WhatsApp",
        tipo: "switch",
        obligatorio: false,
        valor_defecto: "ON (true)",
        nota: "Si se apaga, Sofía/recordatorios no le enviarán avisos automáticos.",
      },
    ],
    trampas_y_errores:
      "• *'No me llega recordatorio a esta clienta':* Abre *Editar cliente* y verifica que tenga *Celular (WhatsApp)* válido y que el switch *Autoriza recordatorios por WhatsApp* esté encendido (etiqueta verde `WhatsApp OK`).\n" +
      "• *Número duplicado:* No pueden existir dos clientas activas con el mismo celular en el mismo salón.",
    preguntas_frecuentes:
      "• *¿Qué significa la etiqueta roja 'X inasistencia(s)'?* Es el conteo automático de cuántas veces se marcó *No asistió* en sus citas.",
    prioridad: 7,
  },
  {
    slug: "softbook-servicios-equipo",
    sistema: "SoftBook",
    modulo: "Servicios y Equipo",
    ruta_app: "/equipo",
    titulo:
      "Cómo crear categorías, procedimientos (servicios) y trabajadoras (especialistas) en SoftBook",
    resumen:
      "Gestión en `/equipo` pestañas 'Servicios' y 'Trabajadoras': categorías personalizadas, duración y tiempo extra, 1 o 2 especialistas requeridas, celular WhatsApp de estilistas, color, especialidades y almuerzo dinámico.",
    keywords: [
      "servicios",
      "procedimientos",
      "crear servicio",
      "nuevo servicio",
      "categorias softbook",
      "trabajadoras",
      "estilistas",
      "especialistas",
      "nueva trabajadora",
      "desactivar trabajadora",
      "almuerzo dinamico",
      "2 especialistas",
      "equipo",
    ],
    prerrequisitos:
      "Solo *Propietaria* y *Administradora* pueden crear/editar servicios, categorías y trabajadoras.",
    preguntas_diagnosticas:
      "¿Quieres crear una categoría, un servicio/procedimiento nuevo o registrar/editar una trabajadora?",
    pasos_detallados:
      "A) CREAR CATEGORÍAS Y SERVICIOS (*Servicios y Equipo* → pestaña *Servicios*):\n" +
      "1. Arriba en *Categorías de tu negocio*, escribe el nombre en *Nueva categoría...* y pulsa *Crear* (para borrarla toca la `×` en su etiqueta).\n" +
      "2. Haz clic en *Nuevo servicio* (`+`) arriba a la derecha → llena:\n" +
      "   • *Nombre del procedimiento* (OBLIGATORIO)\n" +
      "   • *Categoría* (OBLIGATORIO — puedes elegir una existente o escribir una nueva en el campo de abajo y darle *+ Crear*; incluso si no pulsas + Crear, al guardar se crea sola)\n" +
      "   • *Precio* (OBLIGATORIO)\n" +
      "   • *Tiempo de ejecución* (OBLIGATORIO, de 15 min a 12 h; por defecto 2 horas)\n" +
      "   • *Tiempo extra por defecto (opcional)* (0 min a 2 h)\n" +
      "   • *Especialistas requeridas* (`1 especialista` o `2 especialistas simultáneas`)\n" +
      "   • Switch *Procedimiento activo* (ON por defecto)\n" +
      "   → clic en *Guardar*.\n\n" +
      "B) CREAR O EDITAR TRABAJADORAS (*Servicios y Equipo* → pestaña *Trabajadoras*):\n" +
      "1. Haz clic en *Nueva trabajadora* (`+`) arriba a la derecha → llena:\n" +
      "   • *Nombre* (OBLIGATORIO)\n" +
      "   • *Celular WhatsApp (avisos de citas)* (opcional, pero **indispensable** para que Sofía le pida aprobación de citas y ella consulte su agenda/comisiones por WhatsApp!)\n" +
      "   • *Color en el calendario* (6 colores)\n" +
      "   • *Especialidades* (toca las categorías o crea una nueva con *+ Agregar*)\n" +
      "   • *Almuerzo dinámico* (switch ON/OFF, *Duración*, *Ventana desde* y *Ventana hasta*, por defecto 60 min de 12:00 a 15:00)\n" +
      "   • Switch *Trabajadora activa* (ON por defecto)\n" +
      "   → clic en *Guardar*.\n" +
      "2. Desde cada fila de trabajadora también puedes ir directo a *Perfil y comisiones* o *Días libres*.",
    campos_formulario: [
      {
        campo: "Nombre / Categoría / Precio / Tiempo de ejecución (Servicio)",
        tipo: "texto / select / número / select",
        obligatorio: true,
        valor_defecto: "120 min",
        nota: "Todos obligatorios.",
      },
      {
        campo: "Tiempo extra / Especialistas requeridas / Activo (Servicio)",
        tipo: "selects + switch",
        obligatorio: false,
        valor_defecto: "0 min / 1 / ON",
        nota: "Opcionales.",
      },
      {
        campo: "Nombre (Trabajadora)",
        tipo: "texto",
        obligatorio: true,
        valor_defecto: "",
        nota: "Obligatorio.",
      },
      {
        campo: "Celular WhatsApp (Trabajadora)",
        tipo: "tel",
        obligatorio: false,
        valor_defecto: "",
        nota: "Debe ser DISTINTO al número del bot WhatsApp del salón.",
      },
    ],
    trampas_y_errores:
      "• *Desactivar una trabajadora con citas activas:* Si apagas *Trabajadora activa* y tenía citas futuras, el sistema te muestra un aviso amarillo indicando cuántas citas quedan activas y mantiene su columna (`Nombre · Inactiva`) visible en Agenda para reasignarlas.\n" +
      "• *Si una trabajadora no tiene celular WhatsApp (o tiene el mismo número del bot):* Sofía NO podrá enviarle solicitudes de aprobación de citas ni avisos.",
    preguntas_frecuentes:
      "• *¿Dónde configuro el horario de entrada/salida de todo el salón?* En *Ajustes* (`/ajustes`) → *Horario de atención*.",
    prioridad: 8,
  },
  {
    slug: "softbook-comisiones",
    sistema: "SoftBook",
    modulo: "Servicios y Equipo - Comisiones y Reglas",
    ruta_app: "/equipo",
    titulo:
      "Cómo configurar reglas de comisión, revisar comisiones por período/calendario, editar valores (40+2), pagar y enviar por WhatsApp",
    resumen:
      "Pestaña 'Comisiones' en `/equipo`: 8 rangos de tiempo, 4 KPIs, calendario diario de comisiones, liquidación por especialista o individual, edición inline con notación '40+2', resumen por WhatsApp, perfil individual y CRUD de reglas (% o fijo).",
    keywords: [
      "comisiones",
      "comision",
      "regla de comision",
      "pagar comision",
      "liquidar",
      "marcar pagado",
      "quincena",
      "40+2",
      "calendario comisiones",
      "perfil comisiones",
      "reabrir comision",
      "whatsapp comision",
    ],
    prerrequisitos:
      "Tener el módulo *Comisiones* encendido en *Ajustes → Módulos activos*. Solo *Propietaria* y *Administradora* pueden crear/borrar reglas, editar montos o marcar pagado.",
    preguntas_diagnosticas:
      "¿Quieres crear una regla automática de comisión (% o valor fijo), liquidar/pagar las comisiones de una especialista o corregir un monto puntual?",
    pasos_detallados:
      "1. Ve a *Servicios y Equipo* (`/equipo`) → pestaña *Comisiones*.\n" +
      "2. *Elegir período:* usa los 8 botones superiores (*Día*, *15 días* [por defecto], *Mes*, *2 meses*, *3 meses*, *N meses*, *Año*, *Personalizado*), las flechas `<`/`>`, *Hoy*, el filtro por especialista y el filtro de estado (*Todos*, *Solo pendientes*, *Solo pagadas*).\n" +
      "3. *Calendario de comisiones:* haz clic en cualquier día para filtrar solo las comisiones de esa fecha (vuelve a hacer clic o pulsa *Ver todo el período* para quitar el filtro).\n" +
      "4. *Liquidar o compartir por especialista (*Comisiones por especialista*):*\n" +
      "   • *Ver perfil:* abre el historial completo individual con buscador y filtros propios.\n" +
      "   • *WhatsApp:* abre WhatsApp con el resumen detallado ya redactado para la especialista.\n" +
      "   • *Marcar pagado:* liquida todas las comisiones pendientes de esa especialista en el período elegido.\n" +
      "5. *Editar o pagar 1 solo servicio (*Historial de servicios y comisiones*):*\n" +
      "   • Clic en el *lápiz* (`✏️`) → escribe el valor (ej. `45000` o `40+2` que suma `$42.000`) → *Guardar*.\n" +
      "   • Clic en *Pagar* (o *Reabrir* si necesitas devolverla a pendiente).\n" +
      "6. *Crear regla automática:* botón *Nueva regla* (`+`) arriba a la derecha → *Nombre de la regla* (obligatorio), *Tipo* (*Porcentaje (%)* o *Monto fijo*), valor (obligatorio), *Trabajadora* (todas o específica), *Servicio* (todos o específico), switch *Regla activa* → *Guardar*.",
    campos_formulario: [
      {
        campo: "Nombre / Tipo / Valor (Nueva regla)",
        tipo: "texto / select / número",
        obligatorio: true,
        valor_defecto: "Porcentaje (%)",
        nota: "Si es porcentaje, entre 0 y 100.",
      },
      {
        campo: "Trabajadora / Servicio (Nueva regla)",
        tipo: "selects",
        obligatorio: false,
        valor_defecto: "Todas / Todos",
        nota: "Puedes hacer reglas generales o específicas.",
      },
      {
        campo: "Edición inline de comisión",
        tipo: "texto (ej. 45000 o 40+2)",
        obligatorio: true,
        valor_defecto: "Valor actual",
        nota: "En sumas con '+', valores < 1000 se multiplican por 1.000.",
      },
    ],
    trampas_y_errores:
      "• *No aparece la pestaña Comisiones:* Revisa en *Ajustes → Módulos activos* que el switch *Comisiones* esté encendido.\n" +
      "• *Las citas Canceladas o No asistió no suman comisión:* Se excluyen automáticamente del cálculo.",
    preguntas_frecuentes:
      "• *¿Cómo funciona escribir `40+2`?* Cualquier número menor a 1.000 separado por `+` se multiplica por 1.000 y se suma: `40+2` = `$42.000`, `35+20+2` = `$57.000`.",
    prioridad: 8,
  },
  {
    slug: "softbook-recordatorios-pagos-caja",
    sistema: "SoftBook",
    modulo: "Recordatorios de Pagos Fijos y Resumen de Caja",
    ruta_app: "/recordatorios",
    titulo:
      "Cómo crear recordatorios de gastos fijos (luz, agua, arriendo, internet), registrar pagos y ver el Resumen de caja",
    resumen:
      "Módulo `/recordatorios`: gastos recurrentes (Mensual, Quincenal, Semanal, Pago único), alertas sonoras (silenciar hoy), marcar/deshacer pago con monto real, pestaña Historial y pestaña Resumen de caja (Ingresos - Comisiones - Gastos = Balance neto).",
    keywords: [
      "recordatorios",
      "gastos fijos",
      "pagos del mes",
      "luz",
      "agua",
      "internet",
      "arriendo",
      "insumos",
      "resumen de caja",
      "balance neto",
      "silenciar alerta",
      "marcar pagado gasto",
      "deshacer pago",
    ],
    prerrequisitos:
      "Rol *Propietaria*, *Administradora* o *Recepción* (bloqueado para *Especialistas*; solo admins pueden eliminar recordatorios).",
    preguntas_diagnosticas:
      "¿Quieres crear un recordatorio nuevo de un gasto fijo, marcar uno como pagado o revisar el Resumen de caja del mes?",
    pasos_detallados:
      "1. Entra a *Recordatorios* (`/recordatorios`, en celular se llama *Pagos*).\n" +
      "2. *Crear recordatorio:* haz clic en *Nuevo recordatorio* (`+`) o usa los 5 atajos rápidos (*+ Luz*, *+ Agua*, *+ Internet*, *+ Arriendo del local*, *+ Insumos de belleza*):\n" +
      "   • *Nombre del pago* (obligatorio), *Categoría* (8 opciones), *Valor estimado* (obligatorio).\n" +
      "   • *Frecuencia:* *Mensual*, *Quincenal* (2 veces al mes), *Semanal* o *Pago único*.\n" +
      "   • *Día de vencimiento* (1–31 en mensual, 1–15 en quincenal) o *Fecha* (en semanal/único).\n" +
      "   • *Avisar con anticipación* (0 a 10 días antes; por defecto 3 días), *Cuenta/Referencia* (opcional), *Notas* (opcional) y switch *Activar sonido de alerta*.\n" +
      "   → clic en *Guardar recordatorio*.\n" +
      "3. *Registrar un pago:* en *Pagos del mes*, clic en *Pagar* (o *Marcar pagado* en el banner urgente) → confirma el *Valor real pagado*, elige *Método de pago* (Nequi por defecto), *Referencia* y *Observación* opcionales → *Confirmar pago* (puedes revertirlo con *Deshacer*).\n" +
      "4. *Sonido de alerta:* arriba tienes *Probar sonido* y *Alerta activa / Silenciado hoy*.\n" +
      "5. *Otras pestañas:* *Historial* (últimos 250 pagos) y *Resumen de caja* (muestra *Ingresos cobrados*, *Comisiones del mes*, *Gastos fijos pagados*, *Balance neto estimado* y desglose por método de pago).",
    campos_formulario: [
      {
        campo: "Nombre / Categoría / Valor estimado / Frecuencia",
        tipo: "texto / select / número / select",
        obligatorio: true,
        valor_defecto: "Servicios públicos / Mensual",
        nota: "Todos obligatorios.",
      },
      {
        campo: "Día de vencimiento o Fecha",
        tipo: "número o date",
        obligatorio: true,
        valor_defecto: "Día 10 o hoy",
        nota: "En mensual, si pones 31 se ajusta automático en meses cortos.",
      },
      {
        campo: "Valor real pagado / Método de pago (Registrar pago)",
        tipo: "número / select",
        obligatorio: true,
        valor_defecto: "Estimado / Nequi",
        nota: "Actualiza automáticamente el total real del mes.",
      },
    ],
    trampas_y_errores:
      "• *No puedo borrar un recordatorio:* El botón *basurero* solo aparece para *Propietaria* y *Administradora* (Recepción puede crear, editar y marcar pagado, pero no eliminar).\n" +
      "• *Acceso restringido:* Las *Especialistas* no tienen acceso a `/recordatorios`.",
    preguntas_frecuentes:
      "• *¿Tengo que volver a crear Luz, Agua y Arriendo cada mes?* No, se renuevan automáticamente cada mes según la frecuencia elegida.",
    prioridad: 7,
  },
  {
    slug: "softbook-whatsapp-ui-greenapi",
    sistema: "SoftBook",
    modulo: "WhatsApp Web UI y Conexión Green API",
    ruta_app: "/whatsapp",
    titulo:
      "Cómo usar la bandeja de WhatsApp en SoftBook, pausar/reactivar a Sofía, atender alertas de recepción y conectar Green API",
    resumen:
      "Bandeja en tiempo real `/whatsapp`: filtros (Piden recepción, No leídos, Equipo, Sofía, Asesor), modo Automático vs Manual por chat y global, sincronizar historial, y modal 'Configuración técnica de WhatsApp' con Green API.",
    keywords: [
      "whatsapp softbook",
      "bandeja whatsapp",
      "green api",
      "conectar whatsapp",
      "tomar chat",
      "pausar sofia",
      "devolver a sofia",
      "reactivar sofia",
      "sincronizar historial",
      "verificar conexion",
      "webhook",
      "piden recepcion",
      "atendida",
      "bot pausado",
      "configuracion tecnica",
    ],
    prerrequisitos:
      "Rol *Propietaria*, *Administradora* o *Recepción* (solo admins pueden usar el engranaje técnico y el encendido global del bot).",
    preguntas_diagnosticas:
      "¿Quieres reactivar a Sofía en un chat puntual, encender/pausar el bot para todo el salón, o conectar/verificar tu instancia de Green API?",
    pasos_detallados:
      "A) ATENDER CHATS Y CAMBIAR ENTRE SOFÍA / RECEPCIÓN (`/whatsapp`):\n" +
      "1. Izquierda: busca por nombre/número o usa las pestañas *Todos*, *Piden recepción* (cuando hay alertas), *No leídos*, *Equipo* (tus estilistas), *Sofía* (chats en automático) y *Asesor* (chats en manual).\n" +
      "2. Al abrir un chat, en el encabezado derecho tienes:\n" +
      "   • *Atendida* (campana tachada, si pedía recepción): apaga la alarma sonora de recepción.\n" +
      "   • *Sincronizar* (`↻`): trae los últimos mensajes desde WhatsApp real (Green API).\n" +
      "   • *Tomar chat (pausar Sofía)* ↔ *Devolver a Sofía*: cambia ese chat específico entre Manual y Automático.\n" +
      "3. Si escribes y envías un mensaje abajo (o respondes desde el celular físico del salón), el chat pasa automáticamente a modo *Manual* para no chocar contigo.\n\n" +
      "B) ENCENDER/PAUSAR BOT GLOBAL Y CONECTAR GREEN API (solo Propietaria/Administradora):\n" +
      "1. En el encabezado izquierdo de *WhatsApp*, tienes el botón *ícono de robot* (enciende/pausa a Sofía globalmente) y el *engranaje* (`⚙️`, *Configuración técnica de WhatsApp*).\n" +
      "2. Dentro del engranaje configura:\n" +
      "   • *Número de WhatsApp del negocio (con +57)* (ej. `+573163511784`).\n" +
      "   • *Estado del canal:* *Activo* o *Pausado*.\n" +
      "   • Tarjeta *Conexión Green API*: *apiUrl* (ej. `https://7107.api.greenapi.com`), *idInstance* y *apiTokenInstance* (si ya está guardado puedes dejarlo vacío para conservarlo).\n" +
      "   • Copia el *Webhook URL* con el botón *Copiar* y pégalo en tu panel de Green API → Webhooks.\n" +
      "   • Enciende el switch *Confirmación automática al agendar y recordatorio 24h*.\n" +
      "3. Haz clic en *Guardar configuración* y DESPUÉS haz clic en *Verificar conexión* (el botón de verificar se bloquea si tienes cambios sin guardar).",
    campos_formulario: [
      {
        campo: "Número de WhatsApp (con +57)",
        tipo: "tel",
        obligatorio: true,
        valor_defecto: "",
        nota: "Formato internacional obligatorio si Estado = Activo.",
      },
      {
        campo: "Estado del canal",
        tipo: "select",
        obligatorio: true,
        valor_defecto: "paused",
        nota: "Activo o Pausado.",
      },
      {
        campo: "apiUrl / idInstance / apiTokenInstance",
        tipo: "texto / número / password",
        obligatorio: false,
        valor_defecto: "",
        nota: "Si llenas uno, apiUrl e idInstance son obligatorios (y token si no había uno guardado).",
      },
      {
        campo: "Confirmación automática al agendar y recordatorio 24h",
        tipo: "switch",
        obligatorio: false,
        valor_defecto: "OFF",
        nota: "Habilita avisos automáticos.",
      },
    ],
    trampas_y_errores:
      "• *El botón 'Verificar conexión' está deshabilitado:* Primero debes hacer clic en *Guardar configuración*.\n" +
      "• *'Sofía dejó de responder en un chat':* Alguien respondió desde la bandeja o desde el celular de WhatsApp y el chat pasó a *Manual*. Abre ese chat y haz clic en *Devolver a Sofía*.\n" +
      "• *'Encender bot' está deshabilitado:* Primero cambia *Estado del canal* a *Activo* y guarda.",
    preguntas_frecuentes:
      "• *¿Por qué sale la etiqueta 'WhatsApp teléfono' en algunos mensajes enviados?* Porque alguien respondió directamente desde el teléfono físico del salón (y eso también pausa a Sofía en ese chat para no cruzarse).",
    prioridad: 9,
  },
  {
    slug: "softbook-ajustes",
    sistema: "SoftBook",
    modulo:
      "Ajustes del Salón, Horarios, IA, Procedimientos Externos y Módulos",
    ruta_app: "/ajustes",
    titulo:
      "Cómo configurar Datos del negocio, Horarios, Asistente IA (Sofía), Procedimientos externos y Módulos activos",
    resumen:
      "Pantalla `/ajustes`: 5 secciones (las 3 primeras se guardan con el botón 'Guardar cambios' arriba; Procedimientos externos y Módulos activos se guardan al instante).",
    keywords: [
      "ajustes",
      "configuracion softbook",
      "horario",
      "horarios",
      "ultima entrada",
      "salida maxima",
      "asistente ia",
      "tono",
      "faq",
      "preguntas frecuentes",
      "whatsapp asesor",
      "debounce",
      "procedimientos externos",
      "unas",
      "cejas",
      "pestanas",
      "modulos activos",
      "guardar cambios",
    ],
    prerrequisitos:
      "Solo *Propietaria* y *Administradora* pueden editar (Recepción y Especialista ven los campos en solo lectura).",
    preguntas_diagnosticas:
      "¿Qué necesitas cambiar en *Ajustes*: horarios de atención, datos del salón, configuración de Sofía (tono/FAQ/teléfono de asesor), especialistas externos (uñas/cejas/pestañas) o activar un módulo?",
    pasos_detallados:
      "Entra a *Ajustes* (`/ajustes`) en el menú:\n" +
      "1. *Datos del negocio:* *Nombre* (obligatorio), *Teléfono*, *Correo*, *Dirección*.\n" +
      "2. *Horario de atención (entrada y salida máxima):*\n" +
      "   • Atajos rápidos: *Copiar Lunes a todos*, *Lun–Sáb 8am–6pm* o *Todos los días*.\n" +
      "   • Por cada día (Lunes a Domingo): switch abierto/cerrado, *Abre*, *Última entrada* y *Salida máx.* (hasta qué hora pueden terminar los procedimientos largos).\n" +
      "3. *Asistente de IA (WhatsApp):*\n" +
      "   • *Nombre del asistente* (por defecto `Sofía`), *Tono de atención* (4 opciones), *WhatsApp del asesor* (a donde llegan alertas cuando alguien pide asesor; puedes poner varios números separados por coma), *Espera para agrupar mensajes seguidos* (`5` a `15` segundos; recomendado `8 segundos`), *Mensaje de bienvenida* y *Preguntas frecuentes (FAQ)* (*Agregar pregunta*).\n" +
      "   ⚠️ **IMPORTANTE:** Después de editar cualquiera de las secciones 1, 2 o 3, haz clic en el botón *Guardar cambios* arriba a la derecha.\n" +
      "4. *Procedimientos externos / Contacto directo* (se guarda al instante):\n" +
      "   • Para servicios del local que NO llevan agenda en SoftBook (ej. uñas, cejas, pestañas). Clic en *Agregar especialista* → llena *Nombre*, *Teléfono / WhatsApp*, *Servicios que ofrece* y *Palabras clave* separadas por coma → *Guardar contacto*.\n" +
      "5. *Módulos activos* (se guarda al instante al mover el switch):\n" +
      "   • *Comisiones*, *Pagos*, *WhatsApp* y *Agente IA*.",
    campos_formulario: [
      {
        campo: "Nombre (Datos del negocio)",
        tipo: "texto",
        obligatorio: true,
        valor_defecto: "",
        nota: "Obligatorio. Guardar con 'Guardar cambios'.",
      },
      {
        campo: "Abre / Última entrada / Salida máx. por día",
        tipo: "switches + selects",
        obligatorio: false,
        valor_defecto: "Lun-Sáb 8am-6pm (salida 8pm)",
        nota: "Guardar con 'Guardar cambios'.",
      },
      {
        campo:
          "Nombre asistente / Tono / WhatsApp asesor / Espera / Bienvenida / FAQ",
        tipo: "inputs/selects",
        obligatorio: false,
        valor_defecto: "Sofía / 8s",
        nota: "FAQs vacías se descartan al guardar. Guardar con 'Guardar cambios'.",
      },
      {
        campo: "Nombre / Teléfono / Servicios / Palabras clave (Externos)",
        tipo: "textos",
        obligatorio: true,
        valor_defecto: "",
        nota: "Los 3 primeros son obligatorios; se guarda con 'Guardar contacto'.",
      },
    ],
    trampas_y_errores:
      "• *Cambiar horarios o FAQ y salir sin darle 'Guardar cambios':* Los cambios en Datos del negocio, Horarios y Asistente IA NO se guardan solos; debes pulsar *Guardar cambios* arriba.\n" +
      "• *Poner en 'WhatsApp del asesor' el MISMO número del bot:* El sistema bloquea auto-enviarse mensajes; usa el celular personal de recepción o dueña.",
    preguntas_frecuentes:
      "• *¿Qué diferencia hay entre 'Última entrada' y 'Salida máx.'?* *Última entrada* es hasta qué hora se puede empezar una cita, y *Salida máx.* es hasta qué hora se permite que termine un procedimiento largo.",
    prioridad: 8,
  },
  {
    slug: "softbook-bot-sofia-flujos-clientas",
    sistema: "SoftBook",
    modulo: "Bot Sofía - Cómo Atiende Clientas por WhatsApp",
    ruta_app: "/whatsapp",
    titulo:
      "Cómo funciona el bot Sofía con clientas: valoración capilar, aprobación de estilistas, contrapropuestas, recordatorios y asesor",
    resumen:
      "Reglas exactas programadas en Sofía (ai-agent-handler + approval_flow + daily-reconfirmations): servicios externos, Paso 0 de valoración capilar sobreagendable, flujo obligatorio de aprobación por WhatsApp con la estilista, recordatorios adaptativos y derivación a recepción.",
    keywords: [
      "sofia",
      "bot sofia",
      "valoracion capilar",
      "aprobacion estilista",
      "contrapropuesta",
      "recordatorio 24h",
      "recordatorio adaptativo",
      "confirmar por whatsapp",
      "reprogramar whatsapp",
      "duracion",
      "servicios externos",
      "derivar asesor",
      "no responde gracias",
      "debounce",
    ],
    prerrequisitos:
      "Canal de WhatsApp en estado *Activo*, *Agente IA* encendido y chat en modo *Automático*.",
    preguntas_diagnosticas:
      "¿Tienes duda sobre por qué Sofía hizo algo específico con una clienta (valoración capilar, pedir aprobación a la estilista, recordatorios, servicios externos o derivación a asesor)?",
    pasos_detallados:
      "COMPORTAMIENTOS EXACTOS DE SOFÍA CON CLIENTAS:\n" +
      "1. *Servicios externos (uñas, cejas, pestañas, depilación):* Si la clienta pide solo un procedimiento configurado en *Procedimientos externos*, Sofía le responde directo el nombre, teléfono y enlace de WhatsApp de esa especialista sin pedir valoración capilar.\n" +
      "2. *Paso 0 obligatorio (Valoración capilar):* Para procedimientos de cabello, Sofía siempre pregunta si ya se hizo *valoración capilar*.\n" +
      "   • *Si NO se ha hecho valoración:* le agenda una *Valoración capilar* directo (sin costo, mínimo 30 min, advirtiendo que puede esperar un poco). ⚠️ Por diseño, la valoración **SÍ permite sobreagendamiento** (solo respeta horario del salón y días libres/bloqueos de la estilista) y avisa a la estilista con `⚠️ SOBREAGENDADA`.\n" +
      "   • *Si SÍ se hizo valoración:* pregunta qué le recomendaron, consulta servicios y disponibilidad real (nunca le dice a la clienta cuánto dura ni a qué hora termina el procedimiento, solo la hora de inicio) y le pide nombre y apellido completos si no están registrados.\n" +
      "3. *Aprobación obligatoria de la estilista:* Para combos/tratamientos, Sofía NO agenda directo sin permiso — primero le escribe por WhatsApp a la estilista elegida (*Sí*, proponer otro día/hora, o *No puedo*; vence en 24h):\n" +
      "   • Si la estilista dice *Sí*: se crea la cita como *Agendada* (sin confirmar) y se avisa a la clienta.\n" +
      "   • Si propone otro día/hora: Sofía le pregunta a la clienta si acepta con ella (*Sí, con ella*) o prefiere otra estilista.\n" +
      "   • Si dice *No puedo*: Sofía escala automáticamente a la siguiente estilista libre en esa misma hora, o busca otros horarios en los próximos 4 días, o ofrece pasar con asesora / visita presencial.\n" +
      "4. *Recordatorios adaptativos automáticos:* Para citas en estado *Agendada* con consentimiento WhatsApp: se envía **24h antes** (si agendó con >=24h), **8h antes** (10–24h), **2h antes** (4–10h) o **1h antes** (1–4h). Si agendó con <1h no envía recordatorio extra. La clienta responde `1` / `Sí confirmo` (confirma y avisa a estilista) o `2` / `No puedo asistir` (Sofía pregunta si reprograma o cancela).\n" +
      "5. *Reprogramar por Sofía:* Cancela la cita vieja (`Cancelada y reagendada`) y crea una cita nueva enlazada para mantener historial limpio y avisar a la(s) estilista(s).\n" +
      "6. *Pedir asesor:* Cuando una clienta pide asesoría o un humano, Sofía dispara la alerta sonora en SoftBook y escribe al *WhatsApp del asesor*, pero **deja el chat en modo Automático** a propósito hasta que alguien responda o pulse *Tomar chat*.\n" +
      "7. *Silencio inteligente y espera de 8s:* Agrupa ráfagas de mensajes seguidos durante ~8 segundos (configurable 5–15s en Ajustes) y se queda en silencio cuando la clienta se despide (*'gracias'*, *'chao'*, *'ok'* sin preguntas).",
    campos_formulario: [],
    trampas_y_errores:
      "• *'Sofía siguió hablando después de pedir asesor':* Es intencional para no dejar tirada a la clienta; se pausa apenas recepción responde desde SoftBook, responde desde el celular físico o hace clic en *Tomar chat*.\n" +
      "• *'Sofía no respondió a un Gracias o OK':* Es intencional para no alargar despedidas; si la clienta vuelve a preguntar algo, Sofía responde normal.",
    preguntas_frecuentes:
      "• *¿Sofía adapta el trato si escribe un hombre?* Sí, detecta el nombre y si es masculino usa trato cordial sin palabras como 'linda' o 'preciosa'.\n" +
      "• *¿Sofía entiende notas de voz?* No escucha el audio; solo ve `[Mensaje de voz]`, por lo que recepción puede escucharlo o Sofía pedirá que escriban los detalles.",
    prioridad: 9,
  },
  {
    slug: "softbook-bot-sofia-estilistas-errores",
    sistema: "SoftBook",
    modulo: "Bot Sofía - Estilistas por WhatsApp y Solución de Errores",
    ruta_app: "/whatsapp",
    titulo:
      "Qué pueden hacer las estilistas escribiéndole a Sofía por WhatsApp y cómo solucionar errores frecuentes de SoftBook",
    resumen:
      "Comandos naturales de las trabajadoras desde su propio WhatsApp (aprobar/rechazar/contraproponer citas, ver su agenda/horarios libres/comisiones, pedir o quitar día libre/medio día) y matriz completa de solución de errores.",
    keywords: [
      "estilista whatsapp",
      "trabajadora whatsapp",
      "aprobar cita",
      "mis comisiones whatsapp",
      "mi agenda whatsapp",
      "dia libre whatsapp",
      "sofia no responde",
      "error softbook",
      "no llego recordatorio",
      "no llego aviso estilista",
      "sobreagendada",
      "noaccount",
    ],
    prerrequisitos:
      "El celular de la estilista debe estar guardado en *Servicios y Equipo → Trabajadoras* (activo y distinto al número del bot).",
    preguntas_diagnosticas:
      "¿Te está pasando un error con Sofía/WhatsApp o quieres saber qué le puede pedir una estilista a Sofía desde su celular?",
    pasos_detallados:
      "QUÉ PUEDE HACER UNA ESTILISTA ESCRIBIÉNDOLE A SOFÍA DESDE SU WHATSAPP:\n" +
      "*(Sofía la reconoce automáticamente por su celular y le da trato interno; nunca le revela citas ni comisiones de compañeras).*\n" +
      "1. *Responder solicitudes de cita:* escribir `Sí` / `Dale` (aprueba), `No puedo` (rechaza y Sofía escala a otra), o proponer otro horario (ej. `'Ese día no, pero el sábado a las 10 am sí'`).\n" +
      "2. *Consultar su agenda:* `'mi agenda'`, `'mis citas esta semana'`, `'qué tengo hoy'` (incluye duración, tiempo extra, almuerzo y partes).\n" +
      "3. *Ver espacios libres:* `'horarios libres mañana'`, `'qué espacios tengo el viernes'`.\n" +
      "4. *Ver sus propias comisiones:* `'cuánto llevo en comisiones'` (muestra pendiente, pagado y total de la quincena/período).\n" +
      "5. *Reportar día libre, medio día o bloqueo:* `'el viernes tengo día libre'`, `'mañana solo trabajo en la mañana'` (`8am–1pm`), `'en la tarde'` (`1pm–6pm`), o `'el jueves de 2 a 4 pm tengo cita médica'`. Si ya tenía citas en ese horario, Sofía le avisa cuáles chocan y notifica a recepción (NO las cancela solas).\n" +
      "6. *Quitar un día libre:* `'ya sí puedo trabajar el viernes'` o `'quítame el día libre del 18'`.\n" +
      "7. *Ver precios y duraciones del catálogo:* `'precios de servicios'` (a estilistas SÍ les muestra duraciones).\n\n" +
      "SOLUCIÓN DE ERRORES FRECUENTES EN SOFTBOOK:\n" +
      "• *Sofía dejó de responder en un chat:* Abre `/whatsapp` → selecciona el chat → haz clic en *Devolver a Sofía* (se había pasado a *Manual* porque alguien respondió desde recepción o desde el celular).\n" +
      "• *La estilista no recibe avisos ni solicitudes:* Revisa en *Servicios y Equipo → Trabajadoras* que tenga celular válido, esté *Activa*, y que su celular NO sea el mismo del bot.\n" +
      "• *El asesor no recibe alertas de derivación:* Configura un número diferente al del bot en *Ajustes → WhatsApp del asesor* y dale *Guardar cambios*.\n" +
      "• *No llegó recordatorio a una clienta:* Revisa 4 cosas: (1) cita agendada con < 1 hora de anticipación no lleva recordatorio, (2) que la clienta tenga *Autoriza recordatorios por WhatsApp* ON y número válido en *Clientas*, (3) que la cita esté en *Agendada* (si ya está *Confirmada* no manda recordatorio), (4) si el número no tiene WhatsApp (`noaccount`), el sistema deja de reintentar hasta que corrijas el número.\n" +
      "• *Tarda ~8 segundos en responder Sofía:* Es el tiempo normal de espera (*debounce*) para agrupar mensajes seguidos; puedes cambiarlo de 5 a 15s en *Ajustes*.",
    campos_formulario: [],
    trampas_y_errores:
      "• *La estilista NO puede cancelar ni mover citas de clientas directo por WhatsApp:* Si escribe que no puede atender una cita ya agendada, Sofía avisa a recepción/asesor para que la muevan desde la Agenda.\n" +
      "• *Si una clienta respondió a un recordatorio después de 30 horas o la cita ya se movió:* El sistema avisa que el recordatorio venció y debe confirmarse o gestionarse manualmente.",
    preguntas_frecuentes:
      "• *¿Qué pasa si dice 'asistente inteligente está temporalmente ocupado'?* Fallaron temporalmente los servidores de IA (Gemini y Groq) y Sofía activó el menú de respaldo (`1` servicios, `2` horarios/dirección, `3` asesor); se normaliza solo en unos minutos.",
    prioridad: 9,
  },
];
