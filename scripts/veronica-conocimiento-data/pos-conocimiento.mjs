export const POS_CONOCIMIENTO = [
  {
    slug: "pos-venta-credito-fiado",
    sistema: "SoftCreate POS",
    modulo: "POS - Venta a Crédito / Fiado",
    ruta_app: "/pos",
    titulo:
      "Cómo hacer una venta a Crédito / Fiado paso a paso (sin que quede cliente null ni deuda sin cargar)",
    resumen:
      "Flujo exacto y obligatorio para fiar o vender a crédito en SoftCreate POS. Requiere tener al cliente creado y con cupo de crédito asignado antes, seleccionar al cliente en el lápiz azul, registrar el fiado en el botón amarillo '¿Fiado? Presiona' -> Guardar (con mouse, NO Enter), y por último presionar el botón verde 'Cobrar (Enter)'.",
    keywords: [
      "credito",
      "fiado",
      "fiar",
      "venta a credito",
      "hacer un credito",
      "hacer fiado",
      "fiado presiona",
      "lapiz",
      "cliente null",
      "confirmar venta",
      "cobrar credito",
      "registrar fiado",
      "pantalla cobro",
      "estoy aca que hago",
      "venta armada",
      "ya tengo la venta",
      "deuda cliente",
      "anotar fiado",
      "cobrar enter",
    ],
    prerrequisitos:
      "ANTES de cobrar una venta a crédito DEBEN cumplirse 2 prerrequisitos obligatorios:\n" +
      "1) El cliente DEBE estar creado en *Configuración → Clientes* (`/configuracion/clientes`).\n" +
      "2) Ese cliente DEBE tener un cupo de crédito creado en *Configuración → Créditos* (`/configuracion/creditos`). Si no tiene crédito creado allí, NO aparecerá en el buscador de *Registrar fiado*.\n" +
      "3) La caja debe estar abierta y los productos ya agregados al carrito en *Vender* (`/pos`).",
    preguntas_diagnosticas:
      "OBLIGATORIO preguntar antes de mandar al usuario directo a cobrar (a menos que ya lo haya confirmado):\n" +
      "1) ¿Ya tienes creado a ese cliente en *Configuración → Clientes*?\n" +
      "2) ¿Ya le creaste su cupo de crédito en *Configuración → Créditos*?\n" +
      "3) Si el usuario dice 'estoy aquí / ya tengo la venta armada' sin mandar foto, pídele si puede enviar una captura/foto de su pantalla para decirle exacto dónde dar clic.\n" +
      "Si respondió que NO tiene cliente o NO tiene crédito, primero enséñale a crear el cliente (slug `pos-clientes-proveedores`), luego a crear el crédito (slug `pos-creditos-gestion`), y después ya los pasos de volver a la venta y cobrar el fiado.",
    pasos_detallados:
      "FLUJO COMPLETO 100% EXACTO PARA VENTA A CRÉDITO / FIADO:\n" +
      "FASE A — Verificar prerrequisitos (si aún no los tiene):\n" +
      "  • Si NO tiene cliente creado: ir al menú izquierdo → *Configuración* → *Clientes* → botón *Nuevo* → llenar los 5 campos obligatorios (*Nombre*, *Dirección*, *Telefono*, *Email*, *C.C*; *NIT* es opcional) → clic en *Guardar*.\n" +
      "  • Si NO tiene crédito/cupo creado: ir a *Configuración* → *Créditos* → botón *Nuevo* → abrir la lista *Clientes:* y elegir al cliente real (¡ojo que por defecto viene seleccionado el primero, normalmente 'Generico'!) → escribir el *Cupo Maximo* → si ya debía algo antes, encender *¿Crédito antiguo?* y escribir cuánto debe en *Debe...*; si es nuevo dejarlo apagado → clic en *Guardar*.\n" +
      "FASE B — Volver a la venta armada en *Vender* (`/pos`):\n" +
      "  1. Con los productos ya en el carrito, en el panel derecho de métodos de pago haz clic en el botón *Credito* (en celular/tablet toca primero el botón verde *Cobrar* abajo para desplegar los métodos de pago y luego *Credito*). Se abrirá la pantalla de cobro con la etiqueta fucsia/morada *Credito* arriba a la derecha.\n" +
      "  2. *(Solo si vas a aplicar descuento)* Hazlo ANTES de registrar el fiado: escribe el descuento en *Descuentos: (% / $)* y presiona el botón verde *Guardar*. Nunca apliques descuento después de guardar el fiado porque quedaría descuadrada la deuda.\n" +
      "  3. *Asignar al cliente en la factura/venta (para que no quede Cliente vacío/null):* En la parte superior donde dice *Cliente*, haz clic en el *ícono del lápiz azul celeste* (`✏️`) al lado de *Cliente*. Se abre el buscador (*Buscar...*), escribe el nombre del cliente y haz clic sobre su nombre para seleccionarlo. Verifica que su nombre aparezca escrito al lado del lápiz.\n" +
      "  4. *Cargar la deuda al crédito (OBLIGATORIO):* Haz clic en el *botón amarillo* que dice *¿Fiado? Presiona* (está justo encima del botón verde *Cobrar (Enter)*).\n" +
      "  5. Se abre la ventana *Registrar fiado*:\n" +
      "     • Haz clic en el buscador *...buscar*, escribe el nombre del cliente y **haz clic en su nombre de la lista** (solo salen clientes con crédito creado en *Configuración → Créditos*).\n" +
      "     • Revisa que aparezcan su *Nombre*, *Credito máximo aprobado* y *Credito disponible*.\n" +
      "     • *(Opcional)* Escribe una nota en *Observacion (Opcional)*.\n" +
      "     • Haz clic **con el mouse** en el botón verde *Guardar* (⚠️ NO presiones la tecla Enter en este paso).\n" +
      "     • Espera el mensaje verde *'🎉 ¡Registro guardado correctamente! ✨'* y que la ventana *Registrar fiado* se cierre sola.\n" +
      "  6. *Paso final — Cobrar la venta:* Ahora sí, de vuelta en la pantalla de cobro, haz clic en el *botón verde* *Cobrar (Enter)* (o presiona Enter) para confirmar la venta, generar el comprobante y ver el aviso *¡Cobro Exitoso!*.",
    campos_formulario: [
      {
        campo:
          "Tipo de comprobante (botones arriba, ej. Factura / Notas / Ticket)",
        tipo: "botones",
        obligatorio: true,
        valor_defecto: "Comprobante por defecto",
        nota: "Puedes cambiar entre Factura/Notas/Ticket antes de cobrar.",
      },
      {
        campo: "Cliente + botón lápiz azul celeste (✏️)",
        tipo: "buscador emergente",
        obligatorio: true,
        valor_defecto: "Vacío (null)",
        nota: "OBLIGATORIO darle clic al lápiz y elegir al cliente para que la venta y el ticket NO queden sin cliente (null).",
      },
      {
        campo: "Descuentos: (% / $) + botón Guardar",
        tipo: "texto + botón",
        obligatorio: false,
        valor_defecto: "0",
        nota: "Si aplica descuento, guardarlo ANTES de presionar '¿Fiado? Presiona'.",
      },
      {
        campo: "Botón amarillo '¿Fiado? Presiona'",
        tipo: "botón acción",
        obligatorio: true,
        valor_defecto: "N/A",
        nota: "Abre el modal 'Registrar fiado' para cargar el valor al cupo del cliente.",
      },
      {
        campo: "Buscador '...buscar' (en Registrar fiado)",
        tipo: "lista buscable",
        obligatorio: true,
        valor_defecto: "Ninguno",
        nota: "Solo muestra clientes con crédito ya creado en Configuración → Créditos. El botón Guardar sigue deshabilitado hasta elegirlo.",
      },
      {
        campo: "Observacion (Opcional) (en Registrar fiado)",
        tipo: "texto",
        obligatorio: false,
        valor_defecto: "Vacío",
        nota: "Nota opcional sobre el fiado.",
      },
      {
        campo: "Botón verde 'Guardar' (en Registrar fiado)",
        tipo: "botón submit",
        obligatorio: true,
        valor_defecto: "Deshabilitado sin cliente",
        nota: "Hacer clic con el mouse (NO usar tecla Enter).",
      },
      {
        campo: "Botón verde 'Cobrar (Enter)'",
        tipo: "botón confirmación final",
        obligatorio: true,
        valor_defecto: "Activo",
        nota: "Se presiona DE ÚLTIMO, después de haber elegido cliente en el lápiz Y haber guardado el fiado.",
      },
    ],
    trampas_y_errores:
      "⚠️ TRAMPAS CRÍTICAS DEL SISTEMA (siempre advertir al usuario):\n" +
      "1. *Dar clic directo a 'Cobrar (Enter)' sin usar el lápiz ni '¿Fiado? Presiona':* El sistema NO bloquea el cobro porque Restante aparece en $0. Si le das Cobrar directo, la venta queda marcada como Credito pero con Cliente NULL (vacío) y **NO se le carga la deuda al crédito del cliente**.\n" +
      "2. *Son DOS selectores de cliente separados:* Elegir al cliente en el lápiz azul SOLO pone su nombre en la venta/ticket; elegirlo dentro de *Registrar fiado* SOLO carga la deuda al crédito. Hay que elegirlo en AMBOS sitios.\n" +
      "3. *NO presionar la tecla Enter dentro del buscador de clientes ni dentro de 'Registrar fiado':* La pantalla de cobro tiene un atajo global en la tecla Enter y podría disparar *Cobrar* antes de guardar el fiado. Usa clic del mouse en *Guardar*.\n" +
      "4. *Aplicar descuento después de guardar el fiado:* El fiado registra el valor total que había en ese instante. Si aplicas descuento después, la deuda y la venta quedan con valores distintos.\n" +
      "5. *No aparece el cliente en 'Registrar fiado':* Significa que ese cliente aún no tiene un cupo creado en *Configuración → Créditos*.\n" +
      "6. *No aparece el botón amarillo '¿Fiado? Presiona':* Solo aparece cuando el método de pago elegido se llama exactamente *Credito* (sin tilde). Además, *Credito* no está disponible dentro de *Mixto*.\n" +
      "7. *Dentro de la pantalla de cobro NO existen botones para cambiar de método de pago ni existe ningún botón llamado 'Pagar':* Si ya ves la etiqueta rosada/fucsia *Credito* arriba a la derecha o el botón amarillo *¿Fiado? Presiona* abajo, YA estás 100% dentro de un cobro a *Crédito / Fiado*. Si querías cobrar de contado (Efectivo/Nequi), debes hacer clic en *Volver* (abajo a la derecha) y elegir otro método en el panel derecho del POS.\n" +
      "8. *Cuidado con hacer clic dos veces en '¿Fiado? Presiona' → 'Guardar':* Si lo guardas dos veces en la misma venta, se duplica el cargo en el crédito del cliente.\n" +
      "9. *Si dice Credito disponible: '-'*: Cuando el disponible es exactamente $0, el sistema muestra un guion '-' (no tiene cupo disponible).",
    preguntas_frecuentes:
      "• *¿Si ya estoy en la pantalla de cobro de Credito y no he creado al cliente, pierdo la venta?* Puedes dar clic en *Volver* (abajo a la derecha con flecha izquierda) — tu venta sigue armada en el carrito mientras vas a *Configuración → Clientes* y *Configuración → Créditos* (⚠️ ojo: NO cierres sesión ni recargues la página completa porque al recargar o iniciar se limpian ventas pendientes incompletas).\n" +
      "• *¿Puedo pagar una parte en efectivo y fiar el resto con Mixto?* No directamente desde *Mixto*, porque el sistema excluye *Credito* de la pantalla de *Mixto*. Tendrías que fiar la venta completa y luego registrar un *Abonar Crédito* en efectivo por el valor que pagó.\n" +
      "• *¿Qué hago si ya presioné Cobrar por error sin registrar el fiado?* El cobro ya se guardó sin cargar la deuda; puedes registrar la diferencia o pedir soporte a Johan Calderón (3116025328) si necesitas corregir la venta en BD.",
    prioridad: 10,
  },
  {
    slug: "pos-clientes-proveedores",
    sistema: "SoftCreate POS",
    modulo: "Clientes y Proveedores",
    ruta_app: "/configuracion/clientes",
    titulo: "Cómo crear, buscar, editar y eliminar Clientes y Proveedores",
    resumen:
      "Gestión del directorio de Clientes (`/configuracion/clientes`) y Proveedores (`/configuracion/proveedores`). Ambos usan el mismo formulario con 5 campos obligatorios y 1 opcional (NIT).",
    keywords: [
      "cliente",
      "clientes",
      "crear cliente",
      "nuevo cliente",
      "agregar cliente",
      "registrar cliente",
      "proveedor",
      "proveedores",
      "crear proveedor",
      "cc",
      "cedula",
      "nit",
      "generico",
      "editar cliente",
      "eliminar cliente",
    ],
    prerrequisitos:
      "Tener permiso de acceso al módulo *Clientes* o *Proveedores* en tu usuario.",
    preguntas_diagnosticas:
      "¿Quieres crear un cliente nuevo, editar uno que ya existe, o estás teniendo algún error al guardar (por ejemplo un campo obligatorio)?",
    pasos_detallados:
      "CREAR UN CLIENTE (o PROVEEDOR):\n" +
      "1. En el menú lateral izquierdo, haz clic en *Configuración* (ícono de engranaje).\n" +
      "2. Haz clic en la tarjeta *Clientes* (o *Proveedores* si es proveedor).\n" +
      "3. Arriba a la derecha, haz clic en el botón *Nuevo* (ícono `+`).\n" +
      "4. Se abre la ventana *Registrar nuevo cliente* (o *Registrar nuevo proveedor*). Llena los campos:\n" +
      "   • *Nombre* (OBLIGATORIO): nombre completo del cliente.\n" +
      "   • *Dirección* (OBLIGATORIO): dirección física (si no tiene, puedes escribir un dato corto como 'No registra' o el barrio).\n" +
      "   • *Telefono* (OBLIGATORIO): SOLO NÚMEROS (sin espacios, sin guiones ni '+').\n" +
      "   • *Email* (OBLIGATORIO): correo válido con `@` (ej. `cliente@correo.com`).\n" +
      "   • *C.C* (OBLIGATORIO): número de cédula, SOLO NÚMEROS.\n" +
      "   • *Identificador Empresa (NIT) (Opcional)*: solo números, puedes dejarlo vacío (se guarda como '-').\n" +
      "5. Haz clic en el botón verde *Guardar* (ícono de disquete). Verás el mensaje *'Todo salió bien, la información quedó guardada correctamente y ya está disponible 🤗'*.\n\n" +
      "BUSCAR, EDITAR O ELIMINAR:\n" +
      "• *Buscar:* escribe en la barra *Buscar...* (busca SOLO por *Nombre*, no por cédula ni teléfono).\n" +
      "• *Editar:* clic en el ícono de *lápiz verde* (`✏️`) en la fila del cliente → cambia los datos → *Guardar*.\n" +
      "• *Eliminar:* clic en el ícono de *basurero rojo* (`🗑️`) → confirma con *Si, eliminar*.",
    campos_formulario: [
      {
        campo: "Nombre",
        tipo: "texto",
        obligatorio: true,
        valor_defecto: "",
        nota: "Se capitaliza automáticamente la primera letra.",
      },
      {
        campo: "Dirección",
        tipo: "texto",
        obligatorio: true,
        valor_defecto: "",
        nota: "Obligatorio. Muestra 'Campo requerido' si queda vacío.",
      },
      {
        campo: "Telefono",
        tipo: "número",
        obligatorio: true,
        valor_defecto: "",
        nota: "Solo dígitos (no acepta guiones ni espacios).",
      },
      {
        campo: "Email",
        tipo: "email",
        obligatorio: true,
        valor_defecto: "",
        nota: "Debe tener formato de correo válido con @.",
      },
      {
        campo: "C.C",
        tipo: "número",
        obligatorio: true,
        valor_defecto: "",
        nota: "Solo dígitos (sin puntos ni guiones).",
      },
      {
        campo: "Identificador Empresa (NIT) (Opcional)",
        tipo: "número",
        obligatorio: false,
        valor_defecto: "-",
        nota: "Único campo opcional del formulario.",
      },
    ],
    trampas_y_errores:
      "• *Los 5 primeros campos son OBLIGATORIOS:* Si dejas vacío *Dirección*, *Telefono*, *Email* o *C.C*, el formulario NO guarda y marca *Campo requerido*.\n" +
      "• *Telefono, C.C y NIT son numéricos:* Si intentas poner espacios, guiones o letras, el campo no te deja escribirlos.\n" +
      "• *No se puede editar ni eliminar 'Generico':* El cliente *Generico* es obligatorio del sistema y muestra error si intentas modificarlo o borrarlo.\n" +
      "• *La búsqueda solo busca por Nombre:* No encuentra clientes si escribes su cédula o celular.\n" +
      "• *Ojo al editar apenas entras a la página:* Si entras directo a Clientes y editas un registro sin haber abierto antes *Nuevo*, puede aparecer el título incompleto ('Editar '). Si notas algo raro al editar, abre *Nuevo*, ciérralo con la X y vuelve a darle editar.\n" +
      "• *La tabla no muestra Teléfono ni Email:* Solo muestra columnas *Nombre*, *Dirección*, *C.C*, *Identificador de empresa* y *Estado*.",
    preguntas_frecuentes:
      "• *¿Qué pongo en Email si mi cliente no tiene correo?* Como el campo *Email* es obligatorio y valida formato de correo, puedes escribir uno genérico como `sincorreo@cliente.com`.\n" +
      "• *¿Crear el cliente ya le da crédito para fiarle?* NO. Después de crear al cliente en *Clientes*, tienes que ir a *Configuración → Créditos* y asignarle su *Cupo Maximo*.",
    prioridad: 9,
  },
  {
    slug: "pos-creditos-gestion",
    sistema: "SoftCreate POS",
    modulo: "Créditos (Cupos, Historial y Tickets)",
    ruta_app: "/configuracion/creditos",
    titulo:
      "Cómo crear un crédito (cupo), editarlo sin borrar deuda y ver historial de ventas y abonos",
    resumen:
      "Administración de cupos de crédito en `/configuracion/creditos`, historial de ventas fiadas y abonos, reimpresión de tickets de crédito y advertencias críticas al editar o eliminar.",
    keywords: [
      "creditos",
      "crear credito",
      "asignar cupo",
      "cupo maximo",
      "credito antiguo",
      "editar credito",
      "borrar credito",
      "eliminar credito",
      "historial credito",
      "ver ventas a credito",
      "saldo actual",
      "credito disponible",
      "debe",
    ],
    prerrequisitos:
      "El cliente DEBE estar creado previamente en *Configuración → Clientes* (`/configuracion/clientes`). No se pueden crear clientes desde la pantalla de Créditos.",
    preguntas_diagnosticas:
      "¿El cliente ya está creado en *Configuración → Clientes*? ¿Quieres crearle un cupo nuevo, modificar su cupo actual o revisar su historial de ventas y abonos?",
    pasos_detallados:
      "CREAR UN CRÉDITO (ASIGNAR CUPO):\n" +
      "1. Ve a *Configuración* → tarjeta *Créditos* (`/configuracion/creditos`).\n" +
      "2. Haz clic en el botón *Nuevo* (arriba a la derecha, ícono `+`).\n" +
      "3. En la ventana *Registrar nuevo crédito*:\n" +
      "   • Haz clic en el desplegable *Clientes:* y **selecciona al cliente real** (⚠️ por defecto aparece seleccionado el primer cliente de tu lista, normalmente *Generico*; ¡cámbialo!).\n" +
      "   • En *Cupo Maximo*, digita el monto máximo que le apruebas fiar (solo números, ej. `500000`).\n" +
      "   • Switch *¿Crédito antiguo?*:\n" +
      "     - Déjalo **APAGADO** si el cliente empieza en $0 de deuda.\n" +
      "     - Enciéndelo (**ON**) solo si el cliente ya te debía dinero desde antes de usar el sistema; aparecerá el campo *Debe...* para escribir esa deuda inicial (el sistema calcula *Crédito Disponible = Cupo Máximo - Debe*).\n" +
      "4. Haz clic en el botón verde *Guardar*. Verás *'El crédito quedó registrado correctamente 🙌'*.\n\n" +
      "EDITAR UN CRÉDITO EXISTENTE (¡CUIDADO CON EL SALDO!):\n" +
      "1. Haz clic en el *lápiz verde* (`✏️`) del cliente en la tabla de Créditos.\n" +
      "2. ⚠️ **MUY IMPORTANTE:** Si el cliente tiene *Saldo Actual* mayor a $0, **ENCIENDE el switch *¿Crédito antiguo?*** antes de guardar para que aparezca su deuda en *Debe...* y se conserve.\n" +
      "3. Ajusta el *Cupo Maximo* (o el saldo si hace falta) y clic en *Guardar*.\n\n" +
      "VER HISTORIAL DE VENTAS FIADAS Y ABONOS (Y REIMPRIMIR TICKET/COMPROBANTE PDF):\n" +
      "1. En la fila del cliente dentro de *Créditos*, haz clic en el ícono de *recibo/factura* (primer ícono en acciones, tooltip *'Ver ventas a crédito'*).\n" +
      "2. Se abre el historial con 2 pestañas: *Ventas* (cargos fiados) y *Abonos* (pagos realizados), ambas con filas clicables e ícono de comprobante.\n" +
      "3. En *Ventas*: haz clic en cualquier fila para abrir el ticket de venta y, desde **computador (PC)**, clic en *Imprimir PDF*.\n" +
      "4. En *Abonos*: haz clic en cualquier abono (tooltip *'Ver comprobante de abono'*) para abrir el comprobante detallado con **fecha y hora exacta**, cliente, método de pago, monto abonado, datos vigentes del crédito (*Crédito máx. aprobado* y *Saldo actual*), observación y botón *Imprimir PDF* (PC).",
    campos_formulario: [
      {
        campo: "Clientes:",
        tipo: "lista desplegable (SelectList)",
        obligatorio: true,
        valor_defecto: "Primer cliente de la lista (usualmente Generico)",
        nota: "¡Siempre cambiar manualmente al cliente deseado!",
      },
      {
        campo: "Cupo Maximo",
        tipo: "número",
        obligatorio: true,
        valor_defecto: "",
        nota: "Monto máximo permitido a crédito.",
      },
      {
        campo: "¿Crédito antiguo?",
        tipo: "switch (ON/OFF)",
        obligatorio: false,
        valor_defecto: "OFF (apagado)",
        nota: "Si se enciende, muestra el campo 'Debe...'. Al EDITAR un crédito con deuda, DEBES encenderlo para no borrar el saldo.",
      },
      {
        campo: "Debe... (visible si ¿Crédito antiguo? = ON)",
        tipo: "número",
        obligatorio: true,
        valor_defecto: "0",
        nota: "Deuda actual del cliente; descuenta del Crédito Disponible.",
      },
    ],
    trampas_y_errores:
      "• ⚠️ *TRAMPA GRAVE AL EDITAR UN CRÉDITO:* Al abrir *Editar crédito*, el switch *¿Crédito antiguo?* siempre arranca APAGADO. Si cambias el *Cupo Maximo* y das *Guardar* sin prender *¿Crédito antiguo?*, el sistema guarda `saldo_actual = 0` y **borra la deuda que llevaba el cliente**! Siempre enciende *¿Crédito antiguo?* al editar si tiene saldo pendiente.\n" +
      "• *No se pueden registrar abonos aquí:* Los abonos a crédito NO se hacen en *Configuración → Créditos*, sino en *Vender* (`/pos`) con el botón inferior *Abonar Crédito* (solo en PC y solo en Efectivo).\n" +
      "• *El desplegable 'Clientes:' NO oculta clientes que ya tienen crédito:* Si el cliente ya tiene un registro en la tabla, edita ese registro en lugar de crear uno duplicado.\n" +
      "• *Error conocido al eliminar crédito:* El botón rojo de basurero en la tabla de Créditos actualmente tiene un fallo técnico interno en el sistema; si necesitas eliminar un crédito, comunícate con Johan Calderón (3116025328).\n" +
      "• *Reimprimir PDF desde historial solo funciona en PC:* En celular o tablet (< 1024px) sale el aviso de que la impresión PDF solo está disponible desde computador.",
    preguntas_frecuentes:
      "• *¿Cómo veo cuánto me debe un cliente?* En *Configuración → Créditos*, busca su nombre en *Buscar...* y mira las columnas *Crédito Máximo*, *Crédito Disponible* y *Saldo Actual* (lo que debe).\n" +
      "• *¿Cómo le recibo un abono a un cliente que me debe?* Ve al menú *Vender* (`/pos`) desde un computador, asegúrate de tener caja abierta y presiona el botón *Abonar Crédito* en la barra inferior.",
    prioridad: 9,
  },
  {
    slug: "pos-abono-credito",
    sistema: "SoftCreate POS",
    modulo: "POS - Abonar a Crédito",
    ruta_app: "/pos",
    titulo: "Cómo registrar un abono o pago a un crédito desde el POS",
    resumen:
      "Los abonos a crédito se registran exclusivamente desde la pantalla Vender (`/pos`) en computador, usando el botón inferior 'Abonar Crédito', únicamente en Efectivo, con ticket de abono e ingreso automático a caja.",
    keywords: [
      "abono",
      "abonar",
      "abonar credito",
      "pagar fiado",
      "pago de credito",
      "cliente paga deuda",
      "ticket abono",
      "saldar deuda",
      "pagar deuda",
    ],
    prerrequisitos:
      "1) Estar en un **computador (pantalla de escritorio)** — el botón *Abonar Crédito* NO aparece en el menú móvil del celular.\n" +
      "2) Tener una **caja abierta** en *Vender* (`/pos`).\n" +
      "3) Que el cliente ya tenga crédito creado en *Configuración → Créditos*.",
    preguntas_diagnosticas:
      "¿Estás en computador con la caja ya abierta en *Vender* (`/pos`)? ¿El cliente te va a abonar en Efectivo?",
    pasos_detallados:
      "1. Entra al menú izquierdo → *Vender* (`/pos`) desde un computador (con tu caja abierta).\n" +
      "2. En la **barra inferior** del POS, haz clic en el botón *Abonar Crédito* (ícono de tarjeta, al lado de *Retirar dinero*).\n" +
      "3. Se abre la pantalla *Abonar Crédito*:\n" +
      "   • Verifica que el método *Efectivo* esté resaltado en amarillo (es el único método habilitado para abonos).\n" +
      "   • Haz clic en el desplegable *Clientes:* y **selecciona manualmente al cliente** que va a abonar.\n" +
      "   • Verifica los datos que muestra debajo: *Credito máximo aprobado*, *Credito disponible* y *Debe*.\n" +
      "   • En *Monto:*, escribe el valor que está abonando el cliente (solo números).\n" +
      "   • En *Motivo (Puede ser blanco)*, escribe una nota opcional (ej. 'Abono parcial').\n" +
      "4. Haz clic en el botón verde *Registrar*.\n" +
      "5. El sistema descuenta la deuda, suma el dinero como ingreso en tu caja actual, abre el cajón monedero (si usas QZ Tray), muestra *'El abono al crédito quedó registrado correctamente 🫶'* e imprime el comprobante *ABONAR CRÉDITO* con saldo anterior y nuevo saldo.",
    campos_formulario: [
      {
        campo: "Método de pago (Efectivo)",
        tipo: "botón fijo",
        obligatorio: true,
        valor_defecto: "Efectivo seleccionado",
        nota: "Único método disponible para abonos.",
      },
      {
        campo: "Clientes:",
        tipo: "lista desplegable (SelectList)",
        obligatorio: true,
        valor_defecto: "Sin seleccionar válido",
        nota: "OBLIGATORIO abrir la lista y seleccionar al cliente antes de presionar Registrar.",
      },
      {
        campo: "Monto:",
        tipo: "número",
        obligatorio: true,
        valor_defecto: "",
        nota: "Valor del abono.",
      },
      {
        campo: "Motivo (Puede ser blanco)",
        tipo: "texto multilínea",
        obligatorio: false,
        valor_defecto: "",
        nota: "Observación opcional que aparece en el ticket.",
      },
    ],
    trampas_y_errores:
      "• *No encuentras 'Abonar Crédito' en celular o tablet:* En pantallas menores a 1200px (`MenuFlotante`) ese botón NO existe. Debes hacerlo desde un computador (o activar vista de escritorio amplia).\n" +
      "• *Dar clic en 'Registrar' sin haber seleccionado al cliente en 'Clientes:':* El botón *Registrar* NO se deshabilita si no eliges cliente y fallará al guardar. Siempre abre *Clientes:* y selecciona el nombre.\n" +
      "• *Solo acepta Efectivo:* No permite elegir Nequi ni Transferencia en la pantalla de abonos.\n" +
      "• *No valida si abonas más de lo que debe en pantalla:* Revisa el valor de *Debe:* antes de escribir el *Monto:*.",
    preguntas_frecuentes:
      "• *¿El abono se suma al cierre de caja?* Sí, se registra automáticamente como un ingreso de efectivo en el turno de caja abierto y aparece en *Entradas* al hacer el cierre.\n" +
      "• *¿Puedo abonar desde Configuración → Créditos?* No, en *Configuración → Créditos* solo se crean/editan cupos y se consulta el historial.",
    prioridad: 8,
  },
  {
    slug: "pos-cobro-efectivo-mixto-otros",
    sistema: "SoftCreate POS",
    modulo: "POS - Pantalla de Cobro (Efectivo, Mixto y Otros Métodos)",
    ruta_app: "/pos",
    titulo:
      "Cómo cobrar una venta en Efectivo, Transferencia/Nequi/Tarjeta o Pago Mixto",
    resumen:
      "Uso completo de la pantalla de cobro (PantallaCobro / IngresoCobro): cambio de comprobante, asignación de cliente, billetes/denominaciones de Efectivo, pago exacto, pago Mixto, vuelto, botón Cobrar (Enter) y alertas de stock bajo.",
    keywords: [
      "cobrar",
      "cobro",
      "efectivo",
      "vuelto",
      "cambio",
      "mixto",
      "pago mixto",
      "nequi",
      "transferencia",
      "tarjeta",
      "denominaciones",
      "billetes",
      "recibido",
      "restante",
      "cobrar enter",
      "comprobante",
      "factura",
      "ticket",
      "cobro exitoso",
    ],
    prerrequisitos:
      "1) Caja abierta en *Vender* (`/pos`).\n2) Al menos 1 producto en el carrito (si está vacío sale el aviso *'Creo que deberías agregar un producto...'*).\n3) Tener permiso operativo *Cobrar venta*.",
    preguntas_diagnosticas:
      "¿Con qué método va a pagar el cliente (Efectivo, Nequi/Transferencia/Tarjeta, Mixto o Crédito/Fiado)? ¿Estás en computador o en celular?",
    pasos_detallados:
      "1. Con los productos ya en el carrito en *Vender* (`/pos`), elige el método de pago en el panel derecho (en celular/tablet, primero toca el botón verde *Cobrar* abajo para mostrar los métodos).\n" +
      "2. Se abre la pantalla de cobro (la etiqueta fucsia arriba a la derecha indica el método elegido):\n" +
      "   • *(Opcional) Cambiar comprobante:* arriba puedes tocar el botón del comprobante que quieras (ej. *Factura*, *Notas*, *Ticket*).\n" +
      "   • *(Opcional) Asignar cliente y aplicar anticipo:* haz clic en el *lápiz azul celeste* (`✏️`) al lado de *Cliente*, busca su nombre y selecciónalo. Si ese cliente tiene **anticipo / saldo a favor disponible**, aparecerá automáticamente la tarjeta *Anticipo disponible* con el switch *Aplicar anticipo* encendido y el monto a aplicar precargado (puedes editar el monto o apagar el switch si no lo usará hoy). El sistema calcula *Total venta*, *Anticipo aplicado* y *Saldo a cobrar hoy* (si el anticipo cubre el 100%, muestra *Venta cubierta 100% con anticipo: presiona Cobrar* y no exige dinero extra). Nota: el anticipo NO se muestra si elegiste *Credito*.\n" +
      "   • *(Solo empresa The Gloss Club)* Puedes elegir el *Comisionista:* en el desplegable debajo de Cliente.\n" +
      "   • *(Opcional) Descuento:* escribe en *Descuentos: (% / $)* y presiona el botón verde *Guardar*.\n" +
      "3. Según el método elegido (sobre el *Saldo a cobrar hoy*):\n" +
      "   • *EN EFECTIVO* (pantalla ancha estilo libro con 2 lados):\n" +
      "     - *Pago exacto:* si el cliente paga exacto (o el anticipo cubrió el 100%), NO necesitas tocar nada en Recibido; solo haz clic en *Cobrar (Enter)* (o presiona Enter).\n" +
      "     - *Si paga con billete más grande (calcular vuelto):* toca los botones de billetes/monedas en la columna derecha (*Denominaciones*) — cada clic **suma** al campo *Recibido* — o escribe el valor en *Otro monto* y pulsa el botón verde *Agregar* (para reiniciar a $0 usa el botón rojo *Limpiar*). El sistema calcula el *Vuelto* automáticamente.\n" +
      "   • *EN UN SOLO MÉTODO DIGITAL (Nequi, Transferencia, Tarjeta, etc.):*\n" +
      "     - El saldo a cobrar hoy ya viene lleno y bloqueado; *Restante* queda en $0. Solo haz clic en *Cobrar (Enter)*.\n" +
      "   • *EN PAGO MIXTO (ej. parte Efectivo + parte Nequi):*\n" +
      "     - Aparece un campo numérico por cada método habilitado (excepto *Mixto* y *Credito*).\n" +
      "     - Escribe cuánto paga en cada método hasta que *Restante* sea `$ 0` (si sobrepasa en Efectivo, calcula *Vuelto*; los métodos digitales NO pueden superar el saldo a cobrar hoy).\n" +
      "4. Haz clic en el botón verde *Cobrar (Enter)* (o presiona Enter).\n" +
      "5. Se abre la ventana de impresión del ticket (`TicketVenta`, que si hubo anticipo imprime *TOTAL DE LA VENTA*, *ANTICIPO APLICADO* y *SALDO PAGADO HOY*) y aparece la tarjeta *¡Cobro Exitoso!* con el *Total de la venta*, *Total pagado* y *Vuelto a entregar* en grande. Presiona *Aceptar y Continuar (Esc)* (o tecla `Esc`).\n" +
      "6. Si algún producto quedó en stock mínimo, saldrá un aviso amarillo *Stock bajo* indicando cuántas unidades quedan.",
    campos_formulario: [
      {
        campo: "Comprobante (botones superiores)",
        tipo: "botones",
        obligatorio: true,
        valor_defecto: "Comprobante por defecto",
        nota: "Muestra serie y correlativo actual (ej. F001-386).",
      },
      {
        campo: "Cliente (lápiz azul celeste)",
        tipo: "buscador",
        obligatorio: false,
        valor_defecto: "Vacío",
        nota: "Opcional en contado; obligatorio en crédito.",
      },
      {
        campo: "Otro monto + Agregar / Limpiar (solo Efectivo)",
        tipo: "número + botones",
        obligatorio: false,
        valor_defecto: "0 (pago exacto)",
        nota: "Suma al monto Recibido.",
      },
      {
        campo: "Denominaciones (solo Efectivo)",
        tipo: "botones de billetes/monedas",
        obligatorio: false,
        valor_defecto: "N/A",
        nota: "Cada clic acumula ese billete al Recibido.",
      },
      {
        campo: "Campos por método (solo Mixto)",
        tipo: "números",
        obligatorio: true,
        valor_defecto: "Vacíos",
        nota: "La suma debe dejar Restante en $0.",
      },
      {
        campo: "Botón 'Volver' (abajo a la derecha)",
        tipo: "acción",
        obligatorio: false,
        valor_defecto: "N/A",
        nota: "Regresa al carrito sin cobrar ni perder los productos.",
      },
    ],
    trampas_y_errores:
      "• *Aviso 'Falta completar el pago, el restante tiene que ser cero':* En *Mixto* te falta dinero por asignar o pusiste más del total en un método que no es Efectivo.\n" +
      "• *No puedo poner Credito dentro de Mixto:* Por diseño del sistema, *Mixto* excluye *Credito*.\n" +
      "• *Cuidado con la tecla Enter:* Al presionar Enter en la pantalla de cobro, se ejecuta *Cobrar* de inmediato (salvo cuando el cursor está dentro de *Otro monto* o *Descuentos*).\n" +
      "• *Si no imprime el ticket al cobrar:* Revisa en *Configuración → Impresoras* que el switch *Imprimir directo* esté **APAGADO (OFF)** para que abra la ventana de impresión del navegador.",
    preguntas_frecuentes:
      "• *¿Cómo salgo de la pantalla de cobro si el cliente quiere agregar otro producto?* Haz clic en *Volver* (abajo a la derecha, flecha hacia la izquierda); el carrito sigue intacto.\n" +
      "• *¿Dónde pongo notas a una venta normal?* Las ventas normales no tienen campo de notas; solo tienen campo de observación/motivo el *Registrar fiado*, los *Abonos* y las *Entradas/Salidas de caja*.",
    prioridad: 9,
  },
  {
    slug: "pos-descuentos-venta",
    sistema: "SoftCreate POS",
    modulo: "POS - Descuentos en la Venta",
    ruta_app: "/pos",
    titulo:
      "Cómo aplicar o quitar un descuento por porcentaje (%) o dinero ($) al cobrar",
    resumen:
      "Reglas exactas del campo 'Descuentos: (% / $)' en la pantalla de cobro: detección automática entre % y dinero, botón Guardar obligatorio y botón rojo Quitar.",
    keywords: [
      "descuento",
      "descuentos",
      "porcentaje",
      "rebaja",
      "descuento dinero",
      "quitar descuento",
      "no aplica descuento",
      "descuento 100",
      "guardar descuento",
    ],
    prerrequisitos:
      "Estar dentro de la pantalla de cobro (`PantallaCobro`) en *Vender* (`/pos`).",
    preguntas_diagnosticas:
      "¿El descuento que quieres hacer es por porcentaje (ej. 10%) o por un valor fijo en pesos (ej. $5.000)? ¿Ya le diste clic al botón *Guardar* del descuento?",
    pasos_detallados:
      "1. En la pantalla de cobro, ubica el bloque *Descuentos: (% / $)* (en *Efectivo* está abajo a la derecha debajo de los billetes; en los demás métodos está en la columna izquierda).\n" +
      "2. Escribe el descuento siguiendo estas reglas exactas del sistema:\n" +
      "   • *Para porcentaje:* escribe un número del `1` al `100` (ej. `10` o `10%` aplica 10%).\n" +
      "   • *Para valor fijo en dinero:* escribe un número mayor a `100` (ej. `5000`), usa punto de miles (`5.000`) o antepón el signo `$` (`$50`, `$5000`). *(Si quieres descontar menos de $100 en dinero fijo, DEBES escribir `$` adelante, ej. `$50`, si no lo toma como 50%!)*.\n" +
      "3. **OBLIGATORIO:** Haz clic en el botón verde *Guardar* (o presiona Enter estando dentro de ese cuadrito). Solo al presionar *Guardar* verás aparecer *Subtotal*, *Descuento* y el nuevo *Total* rebajado.\n" +
      "4. *Para quitar un descuento:* Haz clic en el botón rojo *Quitar* (o escribe `0` y dale *Guardar*).",
    campos_formulario: [
      {
        campo: "Descuentos: (% / $)",
        tipo: "texto numérico",
        obligatorio: false,
        valor_defecto: "0",
        nota: "1-100 sin $ ni miles = %; >100, con $ o con punto de miles (5.000) = dinero.",
      },
      {
        campo: "Guardar",
        tipo: "botón verde",
        obligatorio: true,
        valor_defecto: "N/A",
        nota: "Aplica el descuento al Total a cobrar.",
      },
      {
        campo: "Quitar",
        tipo: "botón rojo",
        obligatorio: false,
        valor_defecto: "Visible solo si hay descuento",
        nota: "Restaura el total original sin descuento.",
      },
    ],
    trampas_y_errores:
      "• *Escribir el descuento y darle directo a 'Cobrar (Enter)' sin dar clic en 'Guardar':* Si no presionas *Guardar* en el bloque de descuento, el sistema lo ignora y cobra el precio completo.\n" +
      "• *Mezclar `%` y `$`:* Muestra error *'No mezcles % y $ en el mismo descuento'*.\n" +
      "• *Descuento mayor al total o > 100%:* El sistema lo bloquea con mensaje rojo.\n" +
      "• *En ventas a Crédito/Fiado:* SIEMPRE guarda el descuento ANTES de presionar *¿Fiado? Presiona*.",
    preguntas_frecuentes:
      "• *¿Se puede hacer un descuento del 100% ($0)?* Sí, escribe `100` o `100%` y dale *Guardar*. Al cobrar queda registrado un movimiento de $0 con el detalle del descuento.\n" +
      "• *¿El descuento sale en el ticket y en Movimientos de Caja?* Sí, aparece en el ticket (Subtotal, Descuento y Total) y queda anotado en la descripción del movimiento de caja.",
    prioridad: 8,
  },
  {
    slug: "pos-apertura-caja",
    sistema: "SoftCreate POS",
    modulo: "POS - Apertura de Caja",
    ruta_app: "/pos",
    titulo: "Cómo abrir (aperturar) la caja para empezar a vender",
    resumen:
      "Al entrar a Vender (/pos) sin turno abierto aparece la pantalla de selección de cajas disponibles (verdes = libre, rojas = aperturada por otro usuario) con monto base y botones APERTURAR u OMITIR.",
    keywords: [
      "abrir caja",
      "apertura",
      "aperturar",
      "aperturar caja",
      "base de caja",
      "caja libre",
      "caja aperturada",
      "omitir",
      "no me deja vender",
      "empezar turno",
    ],
    prerrequisitos:
      "Tener una sucursal y al menos una caja asignada a tu usuario en *Configuración → Usuarios* o *Sucursales y Cajas*.",
    preguntas_diagnosticas:
      "¿Al entrar a *Vender* (`/pos`) te aparece una tarjeta verde *(libre)* o roja *(aperturada)*?",
    pasos_detallados:
      "1. En el menú izquierdo, haz clic en *Vender* (`/pos`).\n" +
      "2. Si no tienes turno abierto, verás el título *'Seleccione una caja para poder aperturarla.'* con las tarjetas de tus cajas asignadas:\n" +
      "   • Etiqueta *verde `(libre)`*: disponible para abrir.\n" +
      "   • Etiqueta *roja `(aperturada)`*: ya la tiene abierta otro usuario (muestra *Caja aperturada por: Rol-Usuario*) y no tiene botones.\n" +
      "3. En una caja libre:\n" +
      "   • *Con base en efectivo:* escribe el dinero inicial en el campo *Aperturar caja con:* (`0.00`) y haz clic en el botón *APERTURAR*.\n" +
      "   • *Sin base ($0):* deja el campo vacío o en `0` y haz clic en *OMITIR* (o en *APERTURAR* con `0`).\n" +
      "4. Verás *'La caja se aperturó correctamente 😌'* y entrarás de una vez al Punto de Venta.",
    campos_formulario: [
      {
        campo: "Aperturar caja con:",
        tipo: "número",
        obligatorio: false,
        valor_defecto: "0.00",
        nota: "Base de efectivo inicial con la que arranca el turno.",
      },
      {
        campo: "OMITIR",
        tipo: "botón",
        obligatorio: false,
        valor_defecto: "N/A",
        nota: "Abre la caja con base $0 (no escribas monto antes de darle OMITIR).",
      },
      {
        campo: "APERTURAR",
        tipo: "botón oscuro/principal",
        obligatorio: false,
        valor_defecto: "N/A",
        nota: "Abre la caja con el monto escrito.",
      },
    ],
    trampas_y_errores:
      "• *Si escribiste un valor y luego te arrepentiste y diste 'OMITIR':* Por un detalle del formulario, borra el número y pon `0` antes de darle *OMITIR* para asegurar que abra en `$0`.\n" +
      "• *Mi caja sale roja `(aperturada)` por otro usuario:* Ese usuario debe cerrar su turno en *Vender → Cerrar caja* antes de que tú puedas abrirla, o debes usar otra caja libre.\n" +
      "• *No me aparece ninguna caja:* Un administrador debe asignarte sucursal y caja en *Configuración → Usuarios* o crear una caja en *Configuración → Sucursales y Cajas*.",
    preguntas_frecuentes:
      "• *¿Puedo entrar a Serialización de Comprobantes sin abrir caja?* No, el sistema muestra *'Caja cerrada'* hasta que abras un turno en *Vender*.",
    prioridad: 8,
  },
  {
    slug: "pos-armar-venta-carrito",
    sistema: "SoftCreate POS",
    modulo: "POS - Armar Venta, Catálogo, Escáner, Venta Manual y Carrito",
    ruta_app: "/pos",
    titulo:
      "Cómo buscar y agregar productos al carrito, usar código de barras, venta manual, cambiar cantidades y borrar productos",
    resumen:
      "Operación diaria del POS (`/pos`): barra superior de cantidad y buscador/escáner, catálogo rápido (Más vendidos y Categorías), venta manual de precio libre (VENTA_MANUAL), edición de cantidades, eliminación de ítems o venta completa, almacén alterno por falta de stock y pestañas en celular.",
    keywords: [
      "armar venta",
      "agregar producto",
      "buscar producto",
      "codigo de barras",
      "escaner",
      "pistola",
      "catalogo",
      "mas vendidos",
      "venta manual",
      "precio libre",
      "cantidad",
      "borrar producto",
      "quitar producto",
      "eliminar venta",
      "carrito",
      "sin stock",
      "almacen alterno",
      "abrir caja registradora",
      "celular",
      "movil",
    ],
    prerrequisitos:
      "Tener la caja abierta en *Vender* (`/pos`). Para venta manual (precio libre), debe existir el producto reservado `VENTA_MANUAL` en la empresa.",
    preguntas_diagnosticas:
      "¿Estás agregando productos con lector de código de barras, escribiendo el nombre, usando el catálogo rápido o haciendo una venta de precio libre? ¿Estás en PC o celular?",
    pasos_detallados:
      "FORMAS DE AGREGAR PRODUCTOS AL CARRITO (en *Vender* `/pos`):\n" +
      "1. *Cambiar cantidad antes de agregar:* En la barra superior izquierda escribe el número en *Cantidad...* (siempre vuelve a `1` después de agregar un producto).\n" +
      "2. *Por buscador de texto:* Escribe el nombre en el campo *Buscar* → se despliega la lista con ícono de caja → haz clic sobre el producto (⚠️ NO uses la tecla Flecha Abajo en el buscador; haz clic con el mouse).\n" +
      "3. *Con lector de código de barras:* Con el cursor en *Buscar*, escanea el código; si cumple el mínimo de dígitos configurado en *Configuración → Empresa → Básico → Cantidad de codigo*, se agrega automáticamente al carrito.\n" +
      "4. *Desde el Catálogo Rápido (panel izquierdo en PC; en celular toca la pestaña 'Catálogo rápido' arriba):*\n" +
      "   • Arriba ves *Más vendidos* (con botón *Top* / *Ver menos* para expandir hasta 8).\n" +
      "   • Abajo ves *Categorías* y un buscador rápido *Filtrar...* (busca por nombre, categoría, código de barras o código interno). Haz clic en una categoría y luego clic en la tarjeta del producto para agregarlo.\n" +
      "5. *Venta Manual / Precio libre (barra superior derecha):*\n" +
      "   • Escribe un texto opcional en *Nombre (opcional)* (si lo dejas vacío sale *'Ítem manual'*).\n" +
      "   • Escribe el valor en *Precio libre* y presiona *Enter* o el botón verde `+`.\n\n" +
      "MODIFICAR O BORRAR PRODUCTOS DEL CARRITO (*Detalle de la venta*, centro en PC o pestaña *Venta actual* en celular):\n" +
      "• Sumar/restar de a 1: botones `-` y `+` de la fila.\n" +
      "• Escribir una cantidad exacta: clic en el *lápiz verde* (`✏️`) junto al número → escribe la cantidad → presiona *Enter* o haz clic fuera.\n" +
      "• Quitar 1 solo producto: clic en el botón *basurero rojo* (`🗑️`) de esa fila.\n" +
      "• Cancelar / limpiar TODA la venta actual: botón rojo *Eliminar venta* en la barra inferior (en celular, botón circular `^` abajo al centro → *Eliminar venta*). ⚠️ Borra inmediato sin pedir confirmación.\n\n" +
      "SI SALE 'SIN EXISTENCIAS EN ALMACÉN ACTUAL' (`SelectAlmacen`):\n" +
      "• Cuando un producto no tiene stock en tu almacén principal, se abre automáticamente una ventana mostrando otros almacenes de la misma sucursal que SÍ tienen unidades; haz clic en el almacén con stock para agregarlo desde ahí (los de otras sucursales solo se muestran como consulta).\n\n" +
      "ABRIR CAJÓN MONEDERO MANUALMENTE:\n" +
      "• Botón *Abrir caja registradora* en la barra superior (requiere QZ Tray activo e impresora térmica configurada).",
    campos_formulario: [
      {
        campo: "Cantidad...",
        tipo: "número (min 1)",
        obligatorio: false,
        valor_defecto: "1",
        nota: "Se reinicia a 1 tras agregar cada producto.",
      },
      {
        campo: "Buscar",
        tipo: "búsqueda / código de barras",
        obligatorio: false,
        valor_defecto: "",
        nota: "Auto-enfocado al abrir POS y tras cobrar.",
      },
      {
        campo: "Nombre (opcional) + Precio libre + botón '+'",
        tipo: "texto + número + botón verde",
        obligatorio: false,
        valor_defecto: "Ítem manual",
        nota: "Precio debe ser > 0 y la empresa debe tener el producto VENTA_MANUAL.",
      },
      {
        campo: "Filtrar... (en Catálogo)",
        tipo: "texto",
        obligatorio: false,
        valor_defecto: "",
        nota: "Filtra productos en memoria por nombre, categoría o códigos.",
      },
    ],
    trampas_y_errores:
      "• *No presionar Flecha Abajo (↓) en el buscador superior:* Existe un detalle en el buscador que falla si presionas Flecha Abajo; selecciona el producto haciendo clic con el mouse.\n" +
      "• *Buscar por número corto (ej. 4 dígitos) en el buscador superior no muestra resultados:* Si escribes 3 o más dígitos pero menos que *Cantidad de codigo* (configurado en Empresa), el buscador superior no consulta el servidor. Usa el buscador *Filtrar...* del Catálogo izquierdo o ajusta *Cantidad de codigo* en *Configuración → Empresa → Básico*.\n" +
      "• *Error 'No existe un producto de venta manual configurado':* Tu empresa no tiene el producto interno `VENTA_MANUAL`; avisa a Johan Calderón (3116025328).\n" +
      "• *'Eliminar venta' NO pregunta confirmación:* Apenas le das clic vacía todo el carrito.\n" +
      "• *No hay botón manual para cambiar de almacén en el POS:* El sistema usa el primer almacén de la sucursal y solo abre la ventana de almacén alterno cuando se agota el stock.",
    preguntas_frecuentes:
      "• *¿Dónde veo lo que llevo agregado en el celular?* En la parte superior del POS hay dos pestañas: *Catálogo rápido* y *Venta actual* (con el número de productos en verde).\n" +
      "• *¿Cómo cambio el precio de un producto al momento de vender?* No se edita el precio unitario en la fila; usa un descuento en la pantalla de cobro o usa *Precio libre* en la barra superior.",
    prioridad: 8,
  },
  {
    slug: "pos-entradas-salidas-dinero",
    sistema: "SoftCreate POS",
    modulo: "POS - Entradas y Salidas de Dinero Multimétodo",
    ruta_app: "/pos",
    titulo:
      "Cómo registrar ingresos (entradas) o retiros/gastos (salidas) en caja con cualquier método de pago (diseño 2 columnas)",
    resumen:
      "Registro multimétodo de dinero que entra o sale sin ser venta (gastos, domicilios, transferencias, aportes) en el nuevo diseño de 2 columnas (`PantallaIngresoSalidaDinero`), permitiendo cualquier método activo excepto Crédito y Mixto, con ticket imprimible y reflejo separado en Cierre de Caja.",
    keywords: [
      "ingresar dinero",
      "retirar dinero",
      "entrada dinero",
      "salida dinero",
      "multimetodo",
      "dos columnas",
      "gasto caja",
      "gasto nequi",
      "retiro caja",
      "retiro nequi",
      "egreso",
      "ingreso caja",
      "sacar plata",
      "meter plata",
    ],
    prerrequisitos: "Tener la caja abierta en *Vender* (`/pos`).",
    preguntas_diagnosticas:
      "¿Vas a registrar un ingreso (entrada) o un retiro/gasto (salida), y por qué método de pago (Efectivo, Nequi, Transferencia, etc.)?",
    pasos_detallados:
      "1. En *Vender* (`/pos`), abre la pantalla:\n" +
      "   • *En PC (barra inferior):* botón verde *Ingresar dinero* (flecha abajo) o *Retirar dinero* (flecha arriba).\n" +
      "   • *En celular/tablet:* toca el botón circular `^` abajo al centro → elige *Ingresar dinero* o *Retirar dinero*.\n" +
      "2. Se abre la ventana *Ingresar dinero a caja* (acento verde) o *Retirar dinero de caja* (acento rojo) en **diseño de 2 columnas**:\n" +
      "   • *Columna izquierda (*Método de pago*):* muestra todos los métodos de pago activos de tu empresa **excepto *Credito* y *Mixto*** (con contador `N disponibles` y *Efectivo* preseleccionado por defecto). Haz clic en el método correspondiente (ej. *Efectivo*, *Nequi*, *Transferencia*, *Daviplata*, etc.).\n" +
      "   • *Columna derecha (formulario):* verifica el cuadro *Método seleccionado:*, escribe el valor en *Monto:* (obligatorio, admite decimales) y escribe el detalle en *Motivo (Puede ser blanco)* (muy recomendado para que salga claro en el cierre y en el comprobante).\n" +
      "3. Haz clic en el botón *Registrar ingreso* (verde) o *Registrar retiro* (rojo).\n" +
      "4. El sistema guarda el movimiento, abre el cajón monedero si aplica, muestra confirmación e imprime el ticket de *ENTRADA* o *SALIDA*.\n" +
      "• *Cómo afecta el Cierre de Caja:* si elegiste *Efectivo*, suma o resta al *Dinero en caja (Efectivo)* físico esperado; si elegiste otro método (ej. *Nequi* o *Transferencia*), aparece agrupado aparte en la sección *Movimientos no-venta en otros métodos* con su *Neto* por método sin descuadrar tu conteo físico de billetes.",
    campos_formulario: [
      {
        campo: "Método de pago (columna izquierda)",
        tipo: "grilla de botones multimétodo",
        obligatorio: true,
        valor_defecto: "Efectivo (o primer método permitido)",
        nota: "Permite todos los métodos de la empresa EXCEPTO Credito y Mixto.",
      },
      {
        campo: "Monto:",
        tipo: "número (step 0.01)",
        obligatorio: true,
        valor_defecto: "",
        nota: "Obligatorio ('Campo requerido').",
      },
      {
        campo: "Motivo (Puede ser blanco)",
        tipo: "textarea",
        obligatorio: false,
        valor_defecto: "",
        nota: "Si queda vacío, en el cierre aparece 'Sin detalle'.",
      },
      {
        campo: "Botón 'Registrar ingreso' / 'Registrar retiro'",
        tipo: "botón verde / rojo",
        obligatorio: true,
        valor_defecto: "N/A",
        nota: "Guarda el movimiento e imprime el comprobante.",
      },
    ],
    trampas_y_errores:
      "• *No aparecen 'Credito' ni 'Mixto' en la columna izquierda:* Están excluidos a propósito porque una entrada/salida directa de caja siempre ocurre sobre un método real.\n" +
      "• *Registrar por error un gasto de Nequi en Efectivo:* Fíjate siempre en el cuadro *Método seleccionado:* arriba del formulario en la columna derecha antes de guardar, porque si queda en *Efectivo* te afectará el conteo físico de caja al cerrar turno.\n" +
      "• *¿Dónde veo después el comprobante de ese ingreso o retiro?* En *Configuración → Movimientos de Caja*, haciendo clic en el ícono de recibo de esa fila para verlo con fecha/hora exacta o imprimir PDF.",
    preguntas_frecuentes:
      "• *¿Los ingresos o retiros en Nequi o Transferencia descuadran mi efectivo físico al cerrar caja?* No; en *Cerrar caja* salen separados en la tarjeta *Movimientos no-venta en otros métodos* y no alteran el *Efectivo en caja*.",
    prioridad: 9,
  },
  {
    slug: "pos-anticipos-saldos-favor",
    sistema: "SoftCreate POS",
    modulo: "POS - Anticipos y Saldos a Favor",
    ruta_app: "/pos",
    titulo:
      "Cómo registrar un anticipo o devolver saldo a favor de un cliente en SoftCreate POS",
    resumen:
      "Módulo 'Anticipos' dentro de Vender (`/pos`, `PantallaAnticipos.jsx`): pestañas 'Registrar anticipo' y 'Devolver anticipo' para clientes registrados (nunca Generico), con cualquier método activo excepto Crédito y Mixto, saldo a favor por cliente, ticket automático y registro en Movimientos de caja y Movimientos de anticipos.",
    keywords: [
      "anticipo",
      "anticipos",
      "saldo a favor",
      "registrar anticipo",
      "devolver anticipo",
      "devolucion anticipo",
      "abono anticipado",
      "separar pedido",
      "cliente con saldo",
      "pantalla anticipos",
      "boton anticipos",
    ],
    prerrequisitos:
      "1) Tener una **caja abierta** en *Vender* (`/pos`).\n" +
      "2) El cliente DEBE estar registrado previamente en *Configuración → Clientes* (`/configuracion/clientes`). El cliente *Generico* está bloqueado para anticipos.",
    preguntas_diagnosticas:
      "¿El cliente ya está creado en *Configuración → Clientes*? ¿Vas a *Registrar anticipo* nuevo o a *Devolver anticipo* de un saldo existente?",
    pasos_detallados:
      "*(Importante: NO existe `/configuracion/anticipos`. Los anticipos se registran y devuelven desde *Vender* → botón *Anticipos*, y el historial/auditoría con tickets se consulta en *Configuración → Movimientos de anticipos* `/configuracion/movimientosanticipos`).*\n\n" +
      "ABRIR LA PANTALLA DE ANTICIPOS (en *Vender* `/pos`):\n" +
      "• *En computador (PC):* haz clic en el botón morado *Anticipos* (ícono de billetera) en la barra inferior.\n" +
      "• *En celular / tablet:* toca el botón circular `^` abajo al centro → toca *Anticipos*.\n\n" +
      "A) REGISTRAR UN ANTICIPO (pestaña morada *Registrar anticipo*):\n" +
      "1. Selecciona el *Método de pago* (aparecen todos los métodos activos **excepto *Credito* y *Mixto***; el seleccionado se resalta en amarillo, por defecto *Efectivo*).\n" +
      "2. En *Cliente:*, haz clic en el buscador (*Buscar o seleccionar cliente registrado...*), busca por nombre o cédula y **haz clic en el cliente** (si ya tenía saldo a favor, lo verás en el recuadro *Saldo a favor actual:*).\n" +
      "3. Escribe el valor en *Monto del anticipo:* (debe ser mayor a 0).\n" +
      "4. *(Opcional)* Escribe el detalle en *Motivo / Observación (opcional):* (ej. 'Anticipo para alisado o pedido').\n" +
      "5. Haz clic en el botón verde *Registrar anticipo*.\n" +
      "6. El sistema suma el valor al saldo a favor del cliente, registra el ingreso en caja con ese método de pago, queda auditado en *Movimientos de anticipos* e imprime el *TicketAnticipo* con saldo anterior y saldo nuevo.\n\n" +
      "B) DEVOLVER UN ANTICIPO (pestaña roja *Devolver anticipo*):\n" +
      "1. Haz clic en la pestaña *Devolver anticipo*.\n" +
      "2. Selecciona el *Método de pago* por el cual devuelves el dinero (cualquier método activo excepto *Credito* y *Mixto*).\n" +
      "3. En *Cliente con saldo:*, elige al cliente (solo salen clientes con saldo disponible > $0). Al seleccionarlo, el campo *Monto a devolver:* se llena automáticamente con todo su saldo disponible (puedes reducirlo para devolución parcial, nunca superarlo).\n" +
      "4. *(Opcional)* Escribe el motivo en *Motivo / Observación (opcional):*.\n" +
      "5. Haz clic en el botón rojo *Confirmar devolución*.\n" +
      "• Nota en pantalla: *si el cliente desea conservar el dinero como saldo a favor para una futura compra, NO registres devolución.*",
    campos_formulario: [
      {
        campo: "Pestañas Registrar anticipo / Devolver anticipo",
        tipo: "botones morado / rojo",
        obligatorio: true,
        valor_defecto: "Registrar anticipo",
        nota: "Al cambiar de pestaña se limpia el formulario.",
      },
      {
        campo: "Método de pago",
        tipo: "grilla de botones (resaltado amarillo)",
        obligatorio: true,
        valor_defecto: "Efectivo",
        nota: "Todos los métodos activos EXCEPTO Credito y Mixto.",
      },
      {
        campo: "Cliente: / Cliente con saldo:",
        tipo: "BuscadorList",
        obligatorio: true,
        valor_defecto: "Vacío",
        nota: "Excluye Generico. En Devolver solo muestra clientes con saldo > $0.",
      },
      {
        campo: "Monto del anticipo: / Monto a devolver:",
        tipo: "número (step 0.01)",
        obligatorio: true,
        valor_defecto: "Vacío (en devolver se precarga el saldo completo)",
        nota: "Mayor a 0; en devolución no puede superar el saldo disponible.",
      },
      {
        campo: "Motivo / Observación (opcional):",
        tipo: "textarea",
        obligatorio: false,
        valor_defecto: "",
        nota: "Se imprime en el comprobante y se ve en Movimientos de anticipos.",
      },
    ],
    trampas_y_errores:
      "• *No existe `/configuracion/anticipos`:* Los anticipos se registran y devuelven **exclusivamente** desde *Vender* (`/pos`) → botón *Anticipos*. El historial se consulta en *Configuración → Movimientos de anticipos*.\n" +
      "• *No aparece el cliente en el buscador de Anticipos:* Primero debes crearlo en *Configuración → Clientes* (`/configuracion/clientes`). Además, *Generico* está bloqueado.\n" +
      "• *No aparecen Credito ni Mixto:* No se permiten para registrar ni devolver anticipos.\n" +
      "• *Si cancelaron una cita en SoftBook con anticipo:* Decide con el cliente si prefiere devolución (usa *Devolver anticipo*) o dejarlo como saldo a favor para otra fecha (no registres devolución; el saldo queda guardado automáticamente).",
    preguntas_frecuentes:
      "• *¿Cómo uso después el anticipo del cliente cuando venga a pagar?* En *Vender* (`/pos`), arma la venta, elige cualquier método de pago (excepto *Credito*), haz clic en el **lápiz azul** junto a *Cliente* y selecciónalo: aparecerá sola la tarjeta *Anticipo disponible* con *Aplicar anticipo* encendido.\n" +
      "• *¿El anticipo afecta la caja de hoy?* Sí: si fue en *Efectivo* suma a *Anticipos recibidos (Efectivo)* en el cierre de hoy; si fue por *Nequi* u otro método aparece en *Movimientos no-venta en otros métodos*.",
    prioridad: 10,
  },
  {
    slug: "pos-aplicacion-anticipo-cobro",
    sistema: "SoftCreate POS",
    modulo: "POS - Aplicación Automática de Anticipo al Cobrar",
    ruta_app: "/pos",
    titulo:
      "Cómo aplicar automáticamente el anticipo / saldo a favor de un cliente al cobrar una venta",
    resumen:
      "En `IngresoCobro.jsx`, al elegir un cliente con saldo a favor mediante el lápiz azul (en cualquier método excepto Crédito), aparece automáticamente la tarjeta 'Anticipo disponible' con el switch 'Aplicar anticipo' activo, descuenta del total para cobrar hoy solo la diferencia y desglosa todo en TicketVenta.",
    keywords: [
      "aplicar anticipo",
      "usar anticipo",
      "descontar anticipo",
      "anticipo disponible",
      "saldo a cobrar hoy",
      "saldo a favor venta",
      "cobrar con anticipo",
      "lapiz azul anticipo",
      "cubierta 100 anticipo",
      "ticket anticipo aplicado",
    ],
    prerrequisitos:
      "1) Que el cliente tenga saldo de anticipo disponible (> $0) registrado previamente en *Vender → Anticipos*.\n" +
      "2) Estar cobrando con un método distinto a *Credito* (Efectivo, Nequi, Transferencia, Tarjeta, Mixto, etc.).",
    preguntas_diagnosticas:
      "¿Ya seleccionaste al cliente tocando el *lápiz azul* (`✏️`) junto a *Cliente* en la pantalla de cobro? ¿Qué método de pago elegiste?",
    pasos_detallados:
      "1. Arma la venta en *Vender* (`/pos`) y haz clic en el método de pago con el que pagará el excedente (o *Efectivo* si el anticipo cubre todo; **NO elijas *Credito***).\n" +
      "2. En la pantalla de cobro, haz clic en el **lápiz azul celeste** (`✏️`) junto a *Cliente*, busca al cliente y selecciónalo.\n" +
      "3. **Detección automática:** Si el cliente tiene saldo a favor, aparece de inmediato la tarjeta *Anticipo disponible* mostrando:\n" +
      "   • El monto disponible del cliente.\n" +
      "   • El switch *Aplicar anticipo* **ENCENDIDO automáticamente**.\n" +
      "   • El campo *Monto a aplicar:* precargado con el máximo posible (`mínimo entre el anticipo y el total de la venta`) y debajo el *Saldo restante cliente*.\n" +
      "4. *(Opcional)* Puedes editar *Monto a aplicar:* si el cliente solo quiere usar una parte hoy, o apagar el switch *Aplicar anticipo* si prefiere guardarlo para otra compra.\n" +
      "5. Revisa el bloque de totales: verás *Total venta*, *Anticipo aplicado (-$X)* y *Saldo a cobrar hoy*.\n" +
      "   • Si *Saldo a cobrar hoy* es `$0`, sale el aviso *'Venta cubierta 100% con anticipo: presiona Cobrar'* y solo debes pulsar *Cobrar (Enter)*.\n" +
      "   • Si queda un saldo pendiente por pagar hoy, recíbelo normal en *Efectivo*, *Nequi*, *Mixto*, etc., y pulsa *Cobrar (Enter)*.\n" +
      "6. En el ticket (`TicketVenta`) y al reimprimirlo queda impreso el desglose completo: *TOTAL DE LA VENTA*, *ANTICIPO APLICADO* y *SALDO PAGADO HOY*.",
    campos_formulario: [
      {
        campo: "Cliente (lápiz azul ✏️)",
        tipo: "buscador",
        obligatorio: true,
        valor_defecto: "Vacío",
        nota: "Indispensable elegir al cliente para que el sistema detecte su saldo de anticipo.",
      },
      {
        campo: "Switch 'Aplicar anticipo'",
        tipo: "switch ON/OFF",
        obligatorio: false,
        valor_defecto: "ON automáticamente si tiene saldo",
        nota: "Desactívalo si el cliente decide conservar su saldo para después.",
      },
      {
        campo: "Monto a aplicar:",
        tipo: "número (0 hasta min(saldo, total))",
        obligatorio: false,
        valor_defecto: "Máximo aplicable",
        nota: "Se ajusta solo si excede el saldo o el total de la venta.",
      },
    ],
    trampas_y_errores:
      "• *'No me sale el anticipo del cliente en la pantalla de cobro':* Revisa 2 cosas: (1) que sí hayas elegido al cliente en el **lápiz azul** (`✏️`) junto a *Cliente*, y (2) que NO estés en método *Credito* (el anticipo no aplica sobre ventas a *Credito*).\n" +
      "• *Si aplicas descuento, hazlo sin problema:* El máximo aplicable de anticipo se recalcula automáticamente sobre el total con descuento.\n" +
      "• *Cada venta solo puede tener 1 aplicación de anticipo:* El sistema bloquea duplicaciones en BD.",
    preguntas_frecuentes:
      "• *¿Qué pasa si el anticipo del cliente es mayor al total de la venta?* El sistema aplica solo el valor exacto de la venta (`Saldo a cobrar hoy = $0`) y el sobrante queda guardado automáticamente en el saldo a favor del cliente para su próxima compra.",
    prioridad: 10,
  },
  {
    slug: "pos-movimientos-anticipos",
    sistema: "SoftCreate POS",
    modulo: "Movimientos de Anticipos (Auditoría)",
    ruta_app: "/configuracion/movimientosanticipos",
    titulo:
      "Cómo consultar, filtrar y ver comprobantes en Movimientos de anticipos",
    resumen:
      "Módulo de auditoría en Configuración → Movimientos de anticipos (`/configuracion/movimientosanticipos`): filtros por fecha, tipo (Todos, Anticipo recibido, Aplicado a venta, Devolución) y cliente, mostrando saldo anterior/nuevo, método de pago y botón clicable 'Ver ticket'. Aclara que `/configuracion/anticipos` NO existe.",
    keywords: [
      "movimientos de anticipos",
      "movimientosanticipos",
      "historial anticipos",
      "auditoria anticipos",
      "configuracion anticipos",
      "donde veo anticipos",
      "saldo anterior",
      "saldo nuevo",
      "aplicado a venta",
      "ver ticket anticipo",
    ],
    prerrequisitos:
      "Tener permiso al módulo *Movimientos de anticipos* (asignado automáticamente a roles `superadmin` y `admin`; se puede dar a otros en *Configuración → Usuarios*).",
    preguntas_diagnosticas:
      "¿Quieres revisar el historial/auditoría de anticipos por fecha o cliente, o necesitas registrar/devolver un anticipo nuevo en el POS?",
    pasos_detallados:
      "1. En el menú lateral izquierdo, haz clic en *Configuración* → tarjeta *Movimientos de anticipos* (`/configuracion/movimientosanticipos`).\n" +
      "2. Usa los filtros superiores para encontrar lo que necesitas:\n" +
      "   • *Rango de fechas:* *Todo*, *Últimos 7 días*, *Últimos 30 días*, *Últimos 12 meses*, *Hoy*, *Por día* o *Limpiar*.\n" +
      "   • *Tipo de movimiento:* botones *Todos*, *Anticipo recibido*, *Aplicado a venta* y *Devolución*.\n" +
      "   • *Buscador por cliente:* escribe el nombre del cliente.\n" +
      "3. Revisa en la tabla: *Fecha y hora*, *Cliente*, *Tipo* (badge verde = Anticipo recibido, morado = Aplicado a venta, rojo = Devolución), *Monto*, *Saldo anterior*, *Saldo nuevo*, *Método de pago*, *Usuario / Cajero*, *Observación* y columna *Venta / Ticket*.\n" +
      "4. Haz clic en el botón verde *Ver ticket* de cualquier fila:\n" +
      "   • Si fue *Aplicado a venta*, abre el ticket completo de la venta (`TicketModal`) con el desglose del anticipo aplicado.\n" +
      "   • Si fue *Anticipo recibido* o *Devolución*, abre el comprobante detallado (`TicketMovimientoModal`) con fecha/hora exacta, saldo anterior, saldo nuevo, observación y botón *Imprimir PDF* (desde PC).",
    campos_formulario: [
      {
        campo: "Filtros de fecha + Tipo (Todos / Anticipo recibido / Aplicado a venta / Devolución)",
        tipo: "botones",
        obligatorio: false,
        valor_defecto: "Hoy / Todos",
        nota: "Filtra la auditoría en tiempo real.",
      },
      {
        campo: "Buscador de cliente",
        tipo: "texto",
        obligatorio: false,
        valor_defecto: "",
        nota: "Filtra por nombre de cliente.",
      },
    ],
    trampas_y_errores:
      "• ⚠️ *NO existe la pantalla `/configuracion/anticipos`:* Fue eliminada a propósito para no duplicar menús. Para **registrar o devolver** anticipos se entra siempre por *Vender* (`/pos`) → botón *Anticipos*; en *Configuración* únicamente existe *Movimientos de anticipos* (`/configuracion/movimientosanticipos`) para auditoría y tickets.\n" +
      "• *Imprimir PDF solo desde computador (PC):* En celular/tablet puedes ver el comprobante en pantalla, pero la impresión PDF requiere PC.",
    preguntas_frecuentes:
      "• *¿Cómo veo qué clientes tienen saldo a favor en este momento?* Desde *Vender* (`/pos`) → botón *Anticipos* → pestaña *Devolver anticipo* → clic en *Cliente con saldo:* (muestra solo clientes con saldo disponible > $0) o buscando en *Movimientos de anticipos* el último *Saldo nuevo* de ese cliente.",
    prioridad: 9,
  },
  {
    slug: "pos-comprobantes-movimientos-pdf",
    sistema: "SoftCreate POS",
    modulo: "Comprobantes Clicables e Impresión PDF (Caja, Anticipos y Abonos)",
    ruta_app: "/configuracion/movimientoscaja",
    titulo:
      "Cómo abrir comprobantes clicables con fecha/hora exacta e imprimir PDF en Movimientos de caja, Movimientos de anticipos y Abonos de Créditos",
    resumen:
      "El visor unificado `TicketMovimientoModal` permite abrir el comprobante detallado con fecha y hora exacta (hora Colombia) e imprimir PDF desde PC para cualquier fila en Movimientos de caja, Movimientos de anticipos y Abonos de Créditos.",
    keywords: [
      "comprobante",
      "comprobantes",
      "comprobante clicable",
      "reimprimir comprobante",
      "imprimir pdf",
      "ticket movimiento",
      "ticket entrada",
      "ticket salida",
      "ticket apertura",
      "comprobante abono",
      "reimprimir abono",
      "comprobante anticipo",
      "fecha hora exacta",
    ],
    prerrequisitos:
      "Tener acceso al módulo correspondiente (*Movimientos de Caja*, *Movimientos de anticipos* o *Créditos*). Para generar/imprimir el PDF se requiere estar en **computador (PC)**.",
    preguntas_diagnosticas:
      "¿De qué módulo necesitas ver o reimprimir el comprobante: *Movimientos de Caja* (venta, entrada, salida, apertura, anticipo), *Movimientos de anticipos* o *Abonos de Créditos*?",
    pasos_detallados:
      "1. *En Movimientos de Caja* (*Configuración → Movimientos de Caja*):\n" +
      "   • TODAS las filas tienen ahora el ícono de recibo (`mdi:receipt-text-outline`) en la columna *Ticket*.\n" +
      "   • Si es *Venta*: abre el ticket completo de venta (`TicketModal`).\n" +
      "   • Si es *Ingreso*, *Salida*, *Apertura*, *Anticipo* o *Devolución anticipo*: abre el comprobante (`TicketMovimientoModal`) con **fecha y hora exacta** (`DD-MM-YYYY HH:mm:ss`), cajero/usuario, sucursal, caja, método de pago, monto y descripción/motivo.\n" +
      "2. *En Movimientos de anticipos* (*Configuración → Movimientos de anticipos*):\n" +
      "   • Haz clic en el botón *Ver ticket* de cualquier fila: abre el ticket de venta si fue *Aplicado a venta*, o el comprobante de anticipo/devolución con fecha/hora exacta, *Saldo anterior* y *Saldo nuevo*.\n" +
      "3. *En Abonos de Créditos* (*Configuración → Créditos*):\n" +
      "   • Haz clic en el ícono de recibo (*Ver ventas a crédito*) de la fila del cliente → cambia a la pestaña *Abonos*.\n" +
      "   • Haz clic directamente sobre cualquier fila de abono (tiene ícono de recibo, tooltip *'Ver comprobante de abono'*): abre el comprobante con **fecha y hora exacta**, cliente, método de pago, monto abonado, datos vigentes del crédito (*Crédito máx. aprobado* y *Saldo actual*) y observación.\n" +
      "4. *Imprimir / descargar PDF:* En cualquiera de los 3 comprobantes, haz clic en el botón negro *Imprimir PDF* abajo (disponible desde computador PC).",
    campos_formulario: [],
    trampas_y_errores:
      "• *Aviso en celular o tablet:* Al tocar *Imprimir PDF* en pantallas <= 1024px o dispositivos móviles sale el aviso *'La generación e impresión de PDF solo está disponible desde un computador (PC)'*. La vista previa del comprobante sí funciona en celular.\n" +
      "• *Fecha y hora exacta:* Todos los comprobantes formatean la fecha y hora exacta en zona horaria Colombia (`DD-MM-YYYY HH:mm:ss`).",
    preguntas_frecuentes:
      "• *¿Ahora puedo reimprimir un ticket de una entrada o salida de caja vieja?* Sí, entra a *Configuración → Movimientos de Caja*, filtra la fecha, haz clic en el ícono de recibo de la fila y pulsa *Imprimir PDF* desde tu PC.",
    prioridad: 9,
  },
  {
    slug: "pos-cuadre-dashboard-cierre-movimientos",
    sistema: "SoftCreate POS",
    modulo: "Cuadre Exacto: Dashboard vs Cierre de Caja vs Movimientos de Caja",
    ruta_app: "/pos",
    titulo:
      "Cómo cuadran exactamente el Dashboard, el Cierre de Caja y Movimientos de Caja (con anticipos y entradas/salidas multimétodo)",
    resumen:
      "Reglas exactas de cuadre financiero en SoftCreate POS: por qué Ventas Totales del Cierre coincide con Tot. ventas del Dashboard al incluir Anticipos aplicados en ventas hoy, cómo se separa Dinero en caja (Efectivo) de Movimientos no-venta en otros métodos, y qué aparece en Movimientos de Caja.",
    keywords: [
      "cuadre",
      "cuadrar",
      "cuadre exacto",
      "dashboard vs cierre",
      "no cuadra cierre",
      "movimientos no venta otros metodos",
      "anticipos aplicados en ventas hoy",
      "efectivo en caja",
      "ventas totales cierre",
      "diferencia dashboard cierre",
    ],
    prerrequisitos:
      "Comparar el mismo rango de fechas/turno entre *Dashboard*, *Cerrar caja* y *Movimientos de Caja*.",
    preguntas_diagnosticas:
      "¿Estás comparando *Ventas Totales* del cierre contra *Tot. ventas* del Dashboard, o revisando el *Efectivo en caja* vs movimientos por Nequi/Transferencia?",
    pasos_detallados:
      "CÓMO FUNCIONA EL CUADRE EXACTO EN LOS 3 MÓDULOS:\n" +
      "1. *Tarjeta 'Dinero en caja (Efectivo)' en Cierre de Caja:*\n" +
      "   • Suma: *Base de caja* + *Ventas (Efectivo)* (neto sin vueltos) + *Entradas (Efectivo)* + *Anticipos recibidos (Efectivo)*.\n" +
      "   • Resta: *Salidas / Gastos (Efectivo)* + *Devoluciones de anticipos (Efectivo)*.\n" +
      "   • Resultado = *Efectivo en caja* (exactamente los billetes/monedas físicos que deben estar en tu gaveta).\n" +
      "2. *Tarjeta 'Ventas Totales' en Cierre de Caja vs 'Tot. ventas' en Dashboard:*\n" +
      "   • Suma el valor real de cada método cobrado en ventas del turno (neto de vueltos en Efectivo) **MÁS** la línea *Anticipos aplicados en ventas hoy*.\n" +
      "   • Así, si una clienta dejó un anticipo ayer y hoy compró aplicando ese anticipo, el valor completo de la venta de hoy cuadra 100% entre *Ventas Totales* del cierre y *Tot. ventas* del Dashboard, sin inflar el efectivo físico de hoy ni duplicar el dinero.\n" +
      "3. *Sección 'Movimientos no-venta en otros métodos' en Cierre de Caja:*\n" +
      "   • Agrupa en tarjetas aparte cada método digital (ej. *Nequi*, *Transferencia*, *Daviplata*) mostrando *Entradas*, *Anticipos recibidos*, *Salidas / Gastos*, *Devoluciones de anticipos*, detalle línea por línea y *Neto* del método — separado del efectivo físico.\n" +
      "4. *Movimientos de Caja (`/configuracion/movimientoscaja`) y tabla en vivo del Dashboard:*\n" +
      "   • Muestran todos los movimientos reales del período con sus 6 etiquetas: *Venta*, *Ingreso*, *Salida*, *Apertura*, *Anticipo* y *Devolución anticipo*, todos clicables para ver comprobante.",
    campos_formulario: [],
    trampas_y_errores:
      "• *Confundir un anticipo recibido hoy con una venta de hoy:* Recibir un anticipo NO es una venta todavía; entra como *Anticipo recibido* en caja (Efectivo o tarjeta de otros métodos). Se cuenta en *Ventas Totales* y *Dashboard* el día en que se confirma la venta y se aplica el anticipo.\n" +
      "• *Comparar un turno abierto de varios días contra Dashboard en filtro 'Hoy':* Asegúrate de poner en Dashboard y Movimientos de Caja el mismo rango de fechas que muestra el encabezado del cierre (`Corte de caja desde ... Hasta ...`).",
    preguntas_frecuentes:
      "• *¿Dónde veo cuánto entró en Nequi por anticipos o ingresos que no fueron ventas?* En *Vender → Cerrar caja*, baja hasta la sección *Movimientos no-venta en otros métodos*: verás la tarjeta de *Nequi* con el detalle exacto y su *Neto*.",
    prioridad: 9,
  },
  {
    slug: "pos-cierre-conteo-caja",
    sistema: "SoftCreate POS",
    modulo: "POS - Cierre y Conteo de Caja",
    ruta_app: "/pos",
    titulo:
      "Cómo hacer el cierre de caja, conteo de efectivo físico y reporte PDF al correo",
    resumen:
      "Flujo completo de cierre de turno: revisar Dinero en caja y Ventas Totales, presionar 'Cerrar caja', digitar efectivo físico contado, ver diferencia verde/roja, pulsar 'Cerrar turno' (envía PDF al correo y cierra sesión automáticamente).",
    keywords: [
      "cerrar caja",
      "cierre de caja",
      "conteo",
      "cuadrar caja",
      "descuadre",
      "diferencia",
      "cerrar turno",
      "reporte cierre",
      "correo cierre",
      "me saco del sistema",
    ],
    prerrequisitos:
      "Tener una caja abierta en *Vender* (`/pos`) y haber registrado todas las ventas, entradas y salidas del turno.",
    preguntas_diagnosticas:
      "¿Ya estás en la pantalla de resumen de *Cierre de caja* o ya pasaste a la pantalla de digitar cuánto efectivo contaste?",
    pasos_detallados:
      "1. En *Vender* (`/pos`), haz clic en *Cerrar caja* (ícono de candado en la barra inferior en PC; o en el menú flotante `^` en celular).\n" +
      "2. Se abre el resumen con el rango de fechas del turno, los indicadores superiores (*Ventas Totales* y *Efectivo en caja*) y las tarjetas:\n" +
      "   • *Dinero en caja (Efectivo):* muestra *Base de caja*, *Ventas (Efectivo)*, *Entradas (Efectivo)* (con detalle), *Anticipos recibidos (Efectivo)* (si hubo), *Salidas / Gastos (Efectivo)* (en rojo con detalle), *Devoluciones de anticipos (Efectivo)* (si hubo) y el total de efectivo físico esperado.\n" +
      "   • *Ventas Totales:* desglose de ventas por cada método de pago más *Anticipos aplicados en ventas hoy* (si hubo) para cuadrar exactamente con *Tot. ventas* del Dashboard.\n" +
      "   • *Movimientos no-venta en otros métodos* (si hubo entradas, salidas, anticipos o devoluciones en Nequi, Transferencia u otro método digital): tarjeta por método con su detalle y *Neto*.\n" +
      "3. Haz clic en el botón *Cerrar caja* (abajo) para pasar al conteo físico.\n" +
      "4. En la pantalla de conteo:\n" +
      "   • Verás arriba el *Efectivo esperado en caja*.\n" +
      "   • Cuenta tus billetes y monedas físicas y escribe el valor total en *¿Cuánto efectivo hay en la caja física?* (obligatorio).\n" +
      "   • Mira la *Diferencia:* en tiempo real:\n" +
      "     - En *verde (`$ 0`)*: la caja cuadró perfecta.\n" +
      "     - En *rojo (diferencia != 0)*: indica sobrante o faltante y avisa que el reporte se enviará al administrador.\n" +
      "5. Haz clic en *Cerrar turno*.\n" +
      "6. El sistema cierra el turno, envía automáticamente el **reporte PDF ejecutivo de cierre** al correo registrado en la empresa, muestra *'🎉 Caja cerrada correctamente 🎉'* y **cierra tu sesión automáticamente** enviándote al inicio de sesión.",
    campos_formulario: [
      {
        campo: "¿Cuánto efectivo hay en la caja física?",
        tipo: "número",
        obligatorio: true,
        valor_defecto: "",
        nota: "Obligatorio ('Campo requerido'). Compara contra el Efectivo esperado.",
      },
      {
        campo: "Cerrar turno",
        tipo: "botón principal",
        obligatorio: true,
        valor_defecto: "N/A",
        nota: "Finaliza el turno, envía correo PDF y cierra sesión automáticamente.",
      },
    ],
    trampas_y_errores:
      "• *'Cerré la caja y el sistema me sacó al login':* Es 100% NORMAL y a propósito — al dar clic en *Cerrar turno*, el sistema cierra la sesión automáticamente por seguridad de turno.\n" +
      "• *No llegó el reporte PDF al correo:* Verifica que el correo de tu empresa esté bien configurado y revisa la carpeta de Spam/Correo no deseado.\n" +
      "• *Me salió diferencia roja antes de cerrar:* Puedes dar clic en *Volver* (arriba a la izquierda), volver al POS, registrar cualquier gasto/ingreso que olvidaste anotar, y volver a *Cerrar caja*.",
    preguntas_frecuentes:
      "• *¿Puedo ver cuánto llevo vendido sin cerrar todavía la caja?* Sí, entra a *Cerrar caja*, mira los totales y luego haz clic en *Volver* arriba a la izquierda sin darle a *Cerrar turno*.",
    prioridad: 8,
  },
  {
    slug: "pos-productos",
    sistema: "SoftCreate POS",
    modulo: "Productos",
    ruta_app: "/configuracion/productos",
    titulo:
      "Cómo crear, editar, buscar y eliminar Productos y activar Controlar stock",
    resumen:
      "Formulario y buscador inteligente de Productos en `/configuracion/productos`: buscador por nombre, código de barras (usando cantidad_codigo) y código interno/creado; creación/edición con precios, Unidad vs Pesado, Categoría, switch Controlar stock y tablas alineadas.",
    keywords: [
      "producto",
      "productos",
      "crear producto",
      "nuevo producto",
      "editar producto",
      "buscar producto",
      "buscador productos",
      "codigo de barras",
      "codigo interno",
      "codigo creado",
      "cantidad_codigo",
      "generar codigo",
      "controlar stock",
      "maneja inventario",
      "stock inicial",
      "stock minimo",
      "pesado",
      "granel",
      "unidad",
      "multiprecios",
      "venta_manual",
      "no deja editar stock",
    ],
    prerrequisitos:
      "Tener creadas las categorías (opcional, por defecto existe *General*) y al menos una sucursal/almacén si vas a controlar stock.",
    preguntas_diagnosticas:
      "¿Vas a buscar un producto por nombre/código, crear uno nuevo o modificar uno existente? ¿Quieres llevar control de inventario (stock) para ese producto?",
    pasos_detallados:
      "BUSCAR PRODUCTOS EN CONFIGURACIÓN → PRODUCTOS (`/configuracion/productos`):\n" +
      "• En la barra superior (*Buscar por nombre, código de barras o código interno...*), puedes escribir o escanear cualquiera de los 3 datos:\n" +
      "  - *Código de barras:* si escribes o escaneas solo números con longitud igual o mayor a *Cantidad de codigo* (`cantidad_codigo`, configurado en *Configuración → Empresa → Básico*), prioriza coincidencia exacta/parcial en *Código de barras* y luego código interno y nombre.\n" +
      "  - *Código interno / creado:* si escribes dígitos cortos o un código alfanumérico con números (ej. `PROD-01`), prioriza *Código interno*, luego código de barras y nombre.\n" +
      "  - *Nombre:* si escribes texto, prioriza coincidencias por nombre (empieza por / contiene) y luego códigos.\n" +
      "• Combina los resultados locales y del servidor sin duplicados y muestra la tabla alineada.\n\n" +
      "CREAR UN PRODUCTO:\n" +
      "1. Ve a *Configuración* → tarjeta *Productos* (`/configuracion/productos`).\n" +
      "2. Haz clic en el botón *Nuevo* (`+`) arriba a la derecha.\n" +
      "3. Llena la columna izquierda:\n" +
      "   • *Nombre* (OBLIGATORIO): se guarda automáticamente en MAYÚSCULAS.\n" +
      "   • *Precio venta* (opcional, si queda vacío se guarda `0`; admite decimales).\n" +
      "   • *Precio compra* (opcional, si queda vacío se guarda `0`; importante para calcular *Ganancias* en el Dashboard).\n" +
      "   • *Codigo de barras* (solo números): escanea el código o presiona el botón *Generar* (si lo dejas vacío, el sistema genera uno de 8 dígitos al guardar).\n" +
      "   • *Codigo interno* (texto/números): ya viene autogenerado o puedes pulsar *Generar* o escribir el tuyo.\n" +
      "4. Llena la columna derecha:\n" +
      "   • *Se vende por:* marca *Unidad* (por defecto) o *Pesado (decimales)* (guarda como `Peso (Kg)`).\n" +
      "   • *Categoria:* elige la categoría en la lista desplegable.\n" +
      "   • *Controlar stock:* switch ON/OFF:\n" +
      "     - Si lo dejas **APAGADO**, podrás venderlo sin descontar ni validar existencias.\n" +
      "     - Si lo **ENCIENDES (ON)**, aparece el panel de inventario: elige *Sucursal:*, *Almacen:*, escribe un número en *Stock* (ej. `10` o `0`), escribe un número en *Stock minimo* (ej. `3`, para alertas) y opcional *Ubicación*.\n" +
      "5. Haz clic en el botón verde *Guardar*.\n\n" +
      "MODIFICAR STOCK DE UN PRODUCTO YA CREADO:\n" +
      "• Una vez creado el stock en un almacén, los campos *Stock*, *Stock minimo* y *Ubicación* quedan bloqueados en Productos con el aviso *'Para modificar el stock existente, dirígete al módulo de Inventario.'* Para sumar o restar existencias debes ir al menú izquierdo → *Inventario* (`/inventario`).\n" +
      "• Si el producto tiene varias bodegas/almacenes, al elegir un almacén donde aún NO tenía stock sí se habilitan los campos para registrarlo por primera vez en ese almacén.",
    campos_formulario: [
      {
        campo: "Nombre",
        tipo: "texto",
        obligatorio: true,
        valor_defecto: "",
        nota: "Se guarda en MAYÚSCULAS.",
      },
      {
        campo: "Precio venta",
        tipo: "número (step 0.01)",
        obligatorio: false,
        valor_defecto: "0",
        nota: "Precio al público.",
      },
      {
        campo: "Precio compra",
        tipo: "número (step 0.01)",
        obligatorio: false,
        valor_defecto: "0",
        nota: "Costo para cálculo de ganancias e inversión.",
      },
      {
        campo: "Codigo de barras + botón Generar",
        tipo: "número",
        obligatorio: false,
        valor_defecto: "Autogenerado si queda vacío",
        nota: "Solo acepta números (no letras).",
      },
      {
        campo: "Codigo interno + botón Generar",
        tipo: "texto",
        obligatorio: false,
        valor_defecto: "Autogenerado",
        nota: "Acepta texto y números.",
      },
      {
        campo: "Se vende por: Unidad / Pesado (decimales)",
        tipo: "checkbox exclusivo",
        obligatorio: true,
        valor_defecto: "Unidad",
        nota: "Pesado (decimales) se guarda como 'Peso (Kg)'.",
      },
      {
        campo: "Categoria",
        tipo: "SelectList",
        obligatorio: true,
        valor_defecto: "Primera categoría (General)",
        nota: "Las categorías se crean en Configuración → Categorías.",
      },
      {
        campo: "Controlar stock:",
        tipo: "switch",
        obligatorio: false,
        valor_defecto: "Conserva estado anterior",
        nota: "Si está ON, DEBES escribir números en Stock y Stock minimo.",
      },
      {
        campo: "Sucursal / Almacen / Stock / Stock minimo / Ubicación",
        tipo: "selects + números + texto",
        obligatorio: false,
        valor_defecto: "Primera sucursal y almacén",
        nota: "Solo visibles si Controlar stock = ON. Bloqueados si ya existe stock en ese almacén.",
      },
    ],
    trampas_y_errores:
      "• ⚠️ *Dejar 'Stock' o 'Stock minimo' vacíos con 'Controlar stock' encendido:* Puede dar error al guardar! Escribe siempre un número (aunque sea `0`).\n" +
      "• *'No me deja cambiar el stock en Productos':* Es normal; el stock inicial se crea en Productos, pero las entradas/salidas posteriores SIEMPRE se registran en *Inventario* (`/inventario`).\n" +
      "• *Apagar 'Controlar stock' al editar:* Muestra alerta de confirmación porque **elimina el registro de stock** del almacén seleccionado.\n" +
      "• *No existe 'Maneja multiprecios' en el formulario:* Aunque algunos manuales viejos lo mencionen, en la pantalla actual no hay switch de multiprecios.\n" +
      "• *Producto `VENTA_MANUAL` protegido:* Es obligatorio del sistema y no se puede editar ni eliminar.\n" +
      "• *'Codigo de barras' solo acepta números:* Si tu código tiene letras, escríbelo en *Codigo interno*.\n" +
      "• *El switch 'Controlar stock' recuerda su último estado:* Al crear otro producto nuevo, revisa si quedó encendido o apagado de la vez anterior.",
    preguntas_frecuentes:
      "• *¿Por qué en el Dashboard me dice 'Puede no ser exacto: X producto(s) no manejan inventario'?* Porque tienes productos con *Controlar stock* apagado y esos no suman al *Total Invertido*.\n" +
      "• *¿Cómo vendo un producto por gramos o kilos?* En *Se vende por:* marca *Pesado (decimales)* y al vender en el POS escribe cantidades decimales como `0.5` o `1.25`.",
    prioridad: 8,
  },
  {
    slug: "pos-inventario-kardex",
    sistema: "SoftCreate POS",
    modulo: "Inventario (Movimientos de Stock / Kardex)",
    ruta_app: "/inventario",
    titulo:
      "Cómo ver el historial de inventario y registrar Entradas (Ingreso) o Salidas de stock",
    resumen:
      "Acceso directo desde el menú izquierdo 'Inventario' (`/inventario`). Permite consultar el kardex de un producto específico y registrar ingresos o salidas manuales en un almacén.",
    keywords: [
      "inventario",
      "inventarios",
      "kardex",
      "stock",
      "agregar stock",
      "sumar stock",
      "restar stock",
      "entrada inventario",
      "salida inventario",
      "ingreso stock",
      "merma",
      "ajuste inventario",
      "no veo movimientos",
    ],
    prerrequisitos:
      "El producto DEBE tener activado *Controlar stock* y una fila de stock creada para ese almacén en *Configuración → Productos* (si nunca le activaste *Controlar stock*, el ajuste desde Inventario fallará).",
    preguntas_diagnosticas:
      "¿Ese producto ya tiene activado *Controlar stock* en *Configuración → Productos*? ¿Quieres sumar stock (*Ingreso*), restar (*Salida*) o consultar el historial?",
    pasos_detallados:
      "CONSULTAR EL HISTORIAL (KARDEX) DE UN PRODUCTO:\n" +
      "1. En el menú lateral izquierdo, haz clic en *Inventario* (ícono de caja `/inventario`).\n" +
      "2. En el buscador superior *...buscar*, escribe el nombre del producto y **haz clic sobre él en la lista desplegable**.\n" +
      "3. La tabla mostrará todos los movimientos de ese producto: *Fecha*, *Sucursal*, *Almacen*, *Nomb. Producto*, *Detalle*, *Origen*, *Tipo* (`ingreso` o `salida`) y *Cantidad*. *(Es un registro de solo lectura: no tiene botones de editar ni borrar).*\n\n" +
      "REGISTRAR UNA ENTRADA (INGRESO) O SALIDA DE STOCK:\n" +
      "1. En *Inventario* (`/inventario`), haz clic en el botón *Nuevo* (`+`) arriba a la derecha.\n" +
      "2. Arriba del modal, elige el tipo en el selector:\n" +
      "   • *Ingreso* (verde — el título cambia a *Registrar entrada*): para sumar unidades que compraste o entraron.\n" +
      "   • *Salida* (rojo — el título cambia a *Registrar salida*): para restar mermas, daños o retiros.\n" +
      "3. En el buscador *...buscar*, escribe y **haz clic en el producto** de la lista. Verifica que abajo muestre el *Producto* y su *Stock actual*.\n" +
      "4. Selecciona la *Sucursal* y el *Almacen*.\n" +
      "5. Escribe la *Cantidad...* (obligatorio) y opcionalmente el *Detalle (Puede ir en blanco).* (si queda vacío se guarda como *'Registro de inventario manual'*).\n" +
      "6. Haz clic en el botón verde *Guardar* (se habilita únicamente cuando ya seleccionaste un producto).",
    campos_formulario: [
      {
        campo: "Ingreso / Salida",
        tipo: "radio toggle",
        obligatorio: true,
        valor_defecto: "Ingreso (verde)",
        nota: "Ingreso suma stock; Salida resta stock.",
      },
      {
        campo: "Buscador '...buscar' de producto",
        tipo: "BuscadorList",
        obligatorio: true,
        valor_defecto: "Ninguno",
        nota: "Debes hacer clic en el producto de la lista para habilitar Guardar.",
      },
      {
        campo: "Sucursal / Almacen",
        tipo: "SelectList",
        obligatorio: true,
        valor_defecto: "Primero disponible",
        nota: "El almacén depende de la sucursal elegida.",
      },
      {
        campo: "Cantidad...",
        tipo: "número",
        obligatorio: true,
        valor_defecto: "",
        nota: "Obligatorio ('Campo requerido').",
      },
      {
        campo: "Detalle (Puede ir en blanco).",
        tipo: "texto",
        obligatorio: false,
        valor_defecto: "Registro de inventario manual",
        nota: "Motivo de la entrada o salida.",
      },
    ],
    trampas_y_errores:
      "• *'Entré a Inventario y la tabla aparece vacía':* La tabla SOLO muestra movimientos cuando buscas y seleccionas un producto específico en el buscador *...buscar*.\n" +
      "• *'El botón Guardar está bloqueado / gris':* Todavía no has hecho clic en un producto dentro de la lista desplegable *...buscar*.\n" +
      "• *'Stock actual aparece con guion `-` y da error al guardar':* Ese producto NO tiene *Controlar stock* activado en ese almacén. Ve primero a *Configuración → Productos*, edita el producto, activa *Controlar stock*, elige esa sucursal/almacén, guarda con stock inicial (ej. `0`), y luego ya podrás moverlo desde *Inventario*.\n" +
      "• *No se pueden editar ni eliminar movimientos de inventario:* Si te equivocaste en una cantidad, haz un movimiento contrario (*Salida* si sumaste de más, o *Ingreso* si restaste de más) con detalle explicativo.",
    preguntas_frecuentes:
      "• *¿Las ventas del POS descuentan el inventario solas?* Sí, automáticamente al agregar/confirmar la venta si el producto tiene *Controlar stock* activo.",
    prioridad: 8,
  },
  {
    slug: "pos-categorias",
    sistema: "SoftCreate POS",
    modulo: "Categorías",
    ruta_app: "/configuracion/categorias",
    titulo: "Cómo crear, editar y eliminar Categorías de productos",
    resumen:
      "Gestión de categorías en `/configuracion/categorias` con nombre obligatorio, imagen opcional y color con CirclePicker. La categoría 'General' está protegida.",
    keywords: [
      "categoria",
      "categorias",
      "crear categoria",
      "nueva categoria",
      "color categoria",
      "imagen categoria",
      "general",
      "clasificar productos",
    ],
    prerrequisitos: "Permiso al módulo *Categorías*.",
    preguntas_diagnosticas:
      "¿Quieres crear una categoría nueva o cambiarle el nombre/color a una existente?",
    pasos_detallados:
      "1. Ve a *Configuración* → tarjeta *Categorías* (`/configuracion/categorias`).\n" +
      "2. Haz clic en *Nuevo* (`+`) arriba a la derecha.\n" +
      "3. *(Opcional)* Haz clic en *+imagen(opcional)* para subir una foto/ícono de la categoría.\n" +
      "4. En el campo *categoría*, escribe el nombre (OBLIGATORIO).\n" +
      "5. En *Color*, elige un círculo de color en la paleta (se muestra en el catálogo rápido del POS).\n" +
      "6. Haz clic en el botón verde *Guardar*.\n" +
      "• Para editar o borrar usa el *lápiz verde* o el *basurero rojo* en la tabla (confirmando *Si, eliminar*).",
    campos_formulario: [
      {
        campo: "+imagen(opcional)",
        tipo: "archivo imagen",
        obligatorio: false,
        valor_defecto: "Sin imagen ('-')",
        nota: "Opcional.",
      },
      {
        campo: "categoría",
        tipo: "texto",
        obligatorio: true,
        valor_defecto: "",
        nota: "Obligatorio ('Campo requerido').",
      },
      {
        campo: "Color",
        tipo: "selector de color (CirclePicker)",
        obligatorio: false,
        valor_defecto: "#F44336",
        nota: "Color visual en la tabla y en el catálogo POS.",
      },
    ],
    trampas_y_errores:
      "• *No se puede editar ni eliminar la categoría 'General':* Es obligatoria del sistema y muestra advertencia si intentas modificarla.",
    preguntas_frecuentes:
      "• *¿Dónde aparecen los colores de las categorías?* En la columna izquierda *Categorías* del catálogo rápido en *Vender* (`/pos`).",
    prioridad: 6,
  },
  {
    slug: "pos-almacenes",
    sistema: "SoftCreate POS",
    modulo: "Almacenes",
    ruta_app: "/configuracion/almacenes",
    titulo: "Cómo crear, editar y eliminar Almacenes (bodegas) por sucursal",
    resumen:
      "Pantalla `/configuracion/almacenes` ('Almacenes por sucursal'): tarjetas por cada sucursal con botón 'Agregar almacen' y edición/eliminación de almacenes no predeterminados.",
    keywords: [
      "almacen",
      "almacenes",
      "bodega",
      "bodegas",
      "deposito",
      "agregar almacen",
      "crear almacen",
      "editar almacen",
      "eliminar almacen",
    ],
    prerrequisitos: "Tener al menos una sucursal creada.",
    preguntas_diagnosticas:
      "¿Quieres agregar un almacén/bodega nuevo dentro de una sucursal existente?",
    pasos_detallados:
      "1. Ve a *Configuración* → tarjeta *Almacenes* (`/configuracion/almacenes`).\n" +
      "2. Verás una tarjeta por cada *Sucursal* (aquí NO hay botón 'Nuevo' arriba ni buscador).\n" +
      "3. Dentro de la tarjeta de la sucursal donde quieres la bodega, haz clic abajo en el botón punteado *Agregar almacen*.\n" +
      "4. En la ventana *Registrar nuevo almacen*, escribe el nombre en *Almacen* (OBLIGATORIO) y haz clic en el botón verde *Guardar*.\n" +
      "• Para editar o borrar un almacén, usa los íconos de lápiz y basurero en la esquina inferior derecha de cada almacén.",
    campos_formulario: [
      {
        campo: "Almacen",
        tipo: "texto",
        obligatorio: true,
        valor_defecto: "",
        nota: "Nombre de la bodega/almacén.",
      },
    ],
    trampas_y_errores:
      "• *No aparece el ícono de eliminar en el almacén principal:* Los almacenes y sucursales por defecto están protegidos contra borrado.\n" +
      "• *Advertencia al eliminar sucursal o almacén:* El sistema advierte que se eliminan ventas relacionadas; ten cuidado.\n" +
      "• *Para crear una Sucursal nueva:* No se hace aquí sino en *Configuración → Sucursales y Cajas*.",
    preguntas_frecuentes:
      "• *¿Por qué crear más de 1 almacén?* Para separar stock (ej. Vitrina vs Bodega) y poder vender desde el almacén alterno cuando se acaba en el principal. Recuerda que los almacenes extra (más de 1) suman 4% en el Índice de Consumo de suscripción.",
    prioridad: 6,
  },
  {
    slug: "pos-sucursales-cajas",
    sistema: "SoftCreate POS",
    modulo: "Sucursales y Cajas",
    ruta_app: "/configuracion/sucursales-cajas",
    titulo: "Cómo crear, editar y eliminar Sucursales y Cajas",
    resumen:
      "Gestión en `/configuracion/sucursales-cajas` ('Cajas por Sucursal'): botones punteados 'Agregar sucursal' y 'Agregar caja', con asignación automática al usuario creador.",
    keywords: [
      "sucursal",
      "sucursales",
      "caja",
      "cajas",
      "agregar sucursal",
      "crear sucursal",
      "agregar caja",
      "crear caja",
      "punto de atencion",
      "nueva sede",
    ],
    prerrequisitos: "Permiso al módulo *Sucursales y Cajas*.",
    preguntas_diagnosticas:
      "¿Quieres crear una sucursal nueva o agregar una caja adicional dentro de una sucursal que ya existe?",
    pasos_detallados:
      "CREAR UNA SUCURSAL:\n" +
      "1. Ve a *Configuración* → *Sucursales y Cajas* (`/configuracion/sucursales-cajas`).\n" +
      "2. Haz clic arriba en el botón punteado *Agregar sucursal*.\n" +
      "3. Llena *Sucursal* (nombre, obligatorio) y *Dirección* (obligatorio) → clic en el botón verde *Guardar*. El sistema crea automáticamente su caja inicial y te la asigna.\n\n" +
      "AGREGAR UNA CAJA EN UNA SUCURSAL:\n" +
      "1. Dentro de la tarjeta de la sucursal correspondiente, haz clic abajo en el botón punteado *Agregar caja*.\n" +
      "2. Escribe el nombre en *Descripcion* (obligatorio, ej. 'Caja 2') → clic en *Guardar*.",
    campos_formulario: [
      {
        campo: "Sucursal (modal sucursal)",
        tipo: "texto",
        obligatorio: true,
        valor_defecto: "",
        nota: "Nombre de la sede/sucursal.",
      },
      {
        campo: "Dirección (modal sucursal)",
        tipo: "texto",
        obligatorio: true,
        valor_defecto: "",
        nota: "Dirección fiscal/física.",
      },
      {
        campo: "Descripcion (modal caja)",
        tipo: "texto",
        obligatorio: true,
        valor_defecto: "",
        nota: "Nombre identificador de la caja.",
      },
    ],
    trampas_y_errores:
      "• *Sucursal y caja por defecto no se pueden borrar:* No muestran el ícono de basurero.\n" +
      "• *Eliminar una sucursal o caja borra ventas relacionadas:* Confirmar solo si estás 100% seguro.\n" +
      "• *Para que un empleado vea la nueva caja:* Recuerda asignársela al crear el usuario en *Configuración → Usuarios*.",
    preguntas_frecuentes:
      "• *¿Tener más sucursales o cajas afecta mi suscripción?* La base incluye 1 sucursal y 1 caja; adicionales ponderan en el Índice de Consumo (10% sucursales extra, 7% cajas extra).",
    prioridad: 6,
  },
  {
    slug: "pos-metodos-pago",
    sistema: "SoftCreate POS",
    modulo: "Métodos de Pago",
    ruta_app: "/configuracion/metodospago",
    titulo:
      "Cómo crear, editar y eliminar Métodos de Pago (Nequi, Daviplata, Tarjeta, etc.)",
    resumen:
      "Gestión de métodos de pago en `/configuracion/metodospago`. Los métodos por defecto (Efectivo, Mixto, Credito) están protegidos contra edición y eliminación.",
    keywords: [
      "metodo de pago",
      "metodos de pago",
      "crear metodo pago",
      "agregar nequi",
      "agregar daviplata",
      "agregar tarjeta",
      "transferencia",
      "formas de pago",
    ],
    prerrequisitos: "Permiso al módulo *Métodos de Pago*.",
    preguntas_diagnosticas:
      "¿Qué método de pago quieres agregar para que aparezca en el POS (por ejemplo Nequi, Daviplata, Datáfono/Tarjeta o Bancolombia)?",
    pasos_detallados:
      "1. Ve a *Configuración* → *Métodos de Pago* (`/configuracion/metodospago`).\n" +
      "2. Haz clic en *Nuevo* (`+`) arriba a la derecha.\n" +
      "3. *(Opcional)* Haz clic en *+imagen(opcional)* para subir el logo del método (ej. logo de Nequi).\n" +
      "4. En *Metodo de pago*, escribe el nombre (OBLIGATORIO, ej. `Nequi`, `Daviplata`, `Tarjeta`).\n" +
      "5. Haz clic en el botón verde *Guardar*. Quedará disponible de inmediato en el panel derecho del POS.",
    campos_formulario: [
      {
        campo: "+imagen(opcional)",
        tipo: "archivo imagen",
        obligatorio: false,
        valor_defecto: "'-'",
        nota: "Ícono que se verá en el botón del POS.",
      },
      {
        campo: "Metodo de pago",
        tipo: "texto",
        obligatorio: true,
        valor_defecto: "",
        nota: "Obligatorio ('Campo requerido').",
      },
    ],
    trampas_y_errores:
      "• *No se pueden editar ni eliminar métodos default:* *Efectivo*, *Mixto* y *Credito* son obligatorios del sistema y lanzan error si intentas editarlos o borrarlos.\n" +
      "• *Importante con 'Credito':* El botón amarillo *¿Fiado? Presiona* del POS solo se activa con el método llamado exactamente *Credito* (sin tilde).",
    preguntas_frecuentes:
      "• *¿Si creo 'Nequi' me sirve en Pago Mixto?* Sí, todos los métodos que crees aparecen automáticamente también dentro de *Mixto* (el único excluido de Mixto es *Credito*).",
    prioridad: 6,
  },
  {
    slug: "pos-usuarios-permisos",
    sistema: "SoftCreate POS",
    modulo: "Usuarios y Permisos",
    ruta_app: "/configuracion/usuarios",
    titulo:
      "Cómo crear empleados/cajeros, asignar caja y configurar permisos por módulo",
    resumen:
      "Gestión de personal en `/configuracion/usuarios`: creación de credenciales (correo y contraseña), asignación de sucursal y caja, selección de rol, checklist granular de permisos (incluyendo Cobrar venta, Ver ganancias, Ver invertido) y estado en línea en tiempo real.",
    keywords: [
      "usuario",
      "usuarios",
      "crear usuario",
      "crear empleado",
      "crear cajero",
      "permisos",
      "roles",
      "sin permiso",
      "acceso restringido",
      "ver ganancias",
      "ver invertido",
      "cobrar venta",
      "cambiar clave",
      "en linea",
    ],
    prerrequisitos:
      "Tener la sucursal y la caja ya creadas. Permiso al módulo *Usuarios*.",
    preguntas_diagnosticas:
      "¿Quieres crear un empleado nuevo, darle/quitarle permisos a uno existente, o le está saliendo *Acceso Restringido* / *No tienes permiso*?",
    pasos_detallados:
      "CREAR UN USUARIO / EMPLEADO:\n" +
      "1. Ve a *Configuración* → *Usuarios* (`/configuracion/usuarios`).\n" +
      "2. Haz clic en *Nuevo* (`+`) arriba a la derecha.\n" +
      "3. En la sección izquierda (*Registrar Usuario*), llena todos los campos (todos obligatorios):\n" +
      "   • *Correo* (con este entrará en *Login → Empleado*).\n" +
      "   • *Contraseña* (mínimo 6 caracteres).\n" +
      "   • *Nombres*, *C.C* (solo números) y *Telefono* (solo números).\n" +
      "   • En *Asignación de caja*: elige *Sucursal:* y luego *Caja:*.\n" +
      "4. En la sección derecha (*Permisos*):\n" +
      "   • En *Tipo:* elige el rol (ej. `admin` o `cajero`); eso marca automáticamente los permisos predeterminados.\n" +
      "   • Revisa y marca/desmarca cada casilla de módulos y permisos operativos (ej. *Cobrar venta*, *Ver ganancias*, *Ver invertido*). Debe haber **al menos 1 casilla marcada**.\n" +
      "5. Haz clic en el botón verde *Guardar*.\n\n" +
      "EDITAR PERMISOS O DATOS DE UN USUARIO:\n" +
      "1. Clic en el *lápiz verde* (`✏️`) del usuario en la tabla.\n" +
      "2. Ajusta *Nombres*, *C.C*, *Telefono* o las casillas de *Permisos* y presiona *Guardar*.",
    campos_formulario: [
      {
        campo: "Correo",
        tipo: "email",
        obligatorio: true,
        valor_defecto: "",
        nota: "Deshabilitado en modo Editar.",
      },
      {
        campo: "Contraseña",
        tipo: "password",
        obligatorio: true,
        valor_defecto: "",
        nota: "Solo obligatorio al crear; deshabilitado en modo Editar.",
      },
      {
        campo: "Nombres / C.C / Telefono",
        tipo: "texto / número / número",
        obligatorio: true,
        valor_defecto: "",
        nota: "Todos obligatorios.",
      },
      {
        campo: "Sucursal: / Caja:",
        tipo: "SelectList",
        obligatorio: true,
        valor_defecto: "Primero disponible",
        nota: "Se guardan al crear el usuario.",
      },
      {
        campo: "Tipo: (Rol) + checklist de Permisos",
        tipo: "SelectList + checkboxes",
        obligatorio: true,
        valor_defecto: "Según permisos_default del rol",
        nota: "Mínimo 1 permiso seleccionado o lanza error 'No hay módulos seleccionados'.",
      },
    ],
    trampas_y_errores:
      "• ⚠️ *Qué NO se puede cambiar al Editar un usuario:* En modo *Editar*, el sistema actualiza *Nombres*, *C.C*, *Telefono* y las casillas de *Permisos*, pero **NO cambia correo, contraseña, rol, sucursal ni caja** en la base de datos. Si necesitas cambiarle contraseña, correo o caja asignada, puedes eliminar y crear de nuevo el usuario o pedir ayuda a Johan Calderón (3116025328).\n" +
      "• *Al empleado le sale 'No tienes permiso para hacer esta acción...' al cobrar o ver ganancias:* Edita ese usuario y márcale las casillas exactas *Cobrar venta*, *Ver ganancias* o *Ver invertido*.\n" +
      "• *Error 'No hay módulos seleccionados':* Marca al menos un permiso en la columna derecha *Permisos* antes de pulsar *Guardar*.",
    preguntas_frecuentes:
      "• *¿Cómo sé qué empleados están conectados ahora mismo?* En la tabla de *Usuarios*, la columna *Usuario* muestra un punto verde pulsante y el texto *En línea* o *Sin sesión activa* en tiempo real.\n" +
      "• *¿Cómo entra el empleado al sistema?* En `/login` hace clic en la tarjeta *Empleado* e ingresa el *Correo* y *Contraseña* que le creaste.",
    prioridad: 8,
  },
  {
    slug: "pos-empresa-moneda",
    sistema: "SoftCreate POS",
    modulo: "Empresa y Moneda",
    ruta_app: "/configuracion/empresa",
    titulo:
      "Cómo editar los datos de la empresa, logo, impuesto, cantidad de dígitos de código de barras y moneda",
    resumen:
      "Configuración de la empresa en `/configuracion/empresa` con dos pestañas en el panel derecho: 'Básico' (nombre, logo, dirección, impuesto, teléfono, cantidad_codigo para escáner) y 'Moneda' (buscador de país con guardado inmediato).",
    keywords: [
      "empresa",
      "datos empresa",
      "logo",
      "cambiar logo",
      "impuesto",
      "iva",
      "moneda",
      "pais",
      "cantidad de codigo",
      "escaner",
      "telefono empresa",
      "basico",
    ],
    prerrequisitos: "Permiso al módulo *Empresa*.",
    preguntas_diagnosticas:
      "¿Quieres cambiar datos básicos/logo de tu empresa, el mínimo de dígitos del lector de códigos de barras, o la moneda/país?",
    pasos_detallados:
      "PESTAÑA 'BÁSICO' (`/configuracion/empresa/empresabasicos`):\n" +
      "1. Ve a *Configuración* → tarjeta *Empresa* (abre directamente en *Básico*).\n" +
      "2. *Cambiar Logo:* haz clic en el botón circular de lápiz sobre la imagen arriba para subir tu logo (se refleja en unos segundos).\n" +
      "3. Edita los campos:\n" +
      "   • *Nombre* (obligatorio), *Dirección* (obligatorio), *Impuesto* (ej. `IVA`, obligatorio), *Valor impuesto* (ej. `19` o `0`, obligatorio).\n" +
      "   • *Telefono de la empresa:* (opcional, solo números — aparece en tickets y para contacto WhatsApp).\n" +
      "   • *Cantidad de codigo:* (opcional, solo números — define desde cuántos dígitos el buscador del POS reconoce automáticamente un escaneo de código de barras, ej. `8`).\n" +
      "4. Haz clic en *Guardar cambios*.\n\n" +
      "PESTAÑA 'MONEDA' (`/configuracion/empresa/monedaconfig`):\n" +
      "1. En el panel derecho de *Empresa*, haz clic en *Moneda*.\n" +
      "2. Escribe tu país en *buscar país...* (ej. `Colombia`) y **haz clic sobre el país en la lista** — se guarda automáticamente al instante (no hay botón de Guardar aparte).",
    campos_formulario: [
      {
        campo: "Logo (lápiz sobre avatar)",
        tipo: "archivo imagen",
        obligatorio: false,
        valor_defecto: "Logo actual",
        nota: "Se sube a Storage y aparece en tickets.",
      },
      {
        campo: "Nombre / Dirección / Impuesto / Valor impuesto",
        tipo: "texto / texto / texto / número",
        obligatorio: true,
        valor_defecto: "Datos actuales",
        nota: "Los 4 son obligatorios.",
      },
      {
        campo: "Telefono de la empresa:",
        tipo: "número",
        obligatorio: false,
        valor_defecto: "",
        nota: "Se imprime en el ticket y QR de WhatsApp.",
      },
      {
        campo: "Cantidad de codigo:",
        tipo: "número",
        obligatorio: false,
        valor_defecto: "",
        nota: "Longitud mínima de dígitos para auto-agregar al escanear código de barras en POS.",
      },
      {
        campo: "buscar país... (en Moneda)",
        tipo: "buscador",
        obligatorio: false,
        valor_defecto: "Moneda actual",
        nota: "Al hacer clic en el país se guarda de inmediato.",
      },
    ],
    trampas_y_errores:
      "• *El escáner de barras no agrega el producto solo:* Revisa el campo *Cantidad de codigo:* en *Empresa → Básico* (por ejemplo, pon `8` si tus códigos tienen 8 o más dígitos; si queda vacío nunca activa el modo escáner).\n" +
      "• *Correo de empresa no se edita aquí:* El correo donde llegan reportes de cierre y facturas viene del registro de la empresa; si necesitas cambiarlo contáctate con Johan Calderón (3116025328).",
    preguntas_frecuentes:
      "• *¿Dónde cambio el NIT y el mensaje de agradecimiento del ticket?* En *Configuración → Ticket* (`/configuracion/ticket`).",
    prioridad: 7,
  },
  {
    slug: "pos-impresoras-ticket-serializacion",
    sistema: "SoftCreate POS",
    modulo: "Impresoras, Ticket y Serialización de Comprobantes",
    ruta_app: "/configuracion/impresoras",
    titulo:
      "Cómo configurar Impresoras térmicas, Cajón Monedero (QZ Tray), Ticket y Serialización de comprobantes",
    resumen:
      "Configuración de impresión térmica (puerto localhost:5076), advertencia crítica sobre el switch 'Imprimir directo', cajón monedero con QZ Tray, personalización de los 5 campos del Ticket y configuración de Series/Correlativos (requiere caja abierta).",
    keywords: [
      "impresora",
      "impresoras",
      "imprimir",
      "no imprime",
      "imprimir directo",
      "termica",
      "5076",
      "qz tray",
      "cajon",
      "cajon monedero",
      "ticket",
      "pie de pagina",
      "nit",
      "ruc",
      "serializacion",
      "comprobante",
      "serie",
      "correlativo",
      "caja cerrada",
    ],
    prerrequisitos:
      "Para *Serialización* (`/configuracion/serealizacion`): DEBES tener la caja abierta en *Vender* (`/pos`). Para *Impresoras* y *Cajón*: estar en el PC donde está conectada la térmica.",
    preguntas_diagnosticas:
      "¿Tu problema es que no sale el ticket al cobrar, quieres configurar el texto/NIT del ticket, abrir el cajón monedero, o cambiar la serie/número de factura (Serialización)?",
    pasos_detallados:
      "A) IMPRESORAS (`/configuracion/impresoras`):\n" +
      "1. Ve a *Configuración* → *Impresoras*.\n" +
      "2. ⚠️ **REGLA CLAVE PARA QUE IMPRIMA EL TICKET AL COBRAR:** Mantén el switch *Imprimir directo* **APAGADO (OFF)** — así el sistema muestra el mensaje *'Se mostrará un cuadro de diálogo al momento de imprimir'* y abre el PDF del ticket en 80mm al confirmar la venta.\n" +
      "3. Si quieres instalar el servidor local (`localhost:5076`) para pruebas de impresora: si no está instalado aparece el botón *Descargar* (descarga el ejecutable de Google Drive), lo instalas y actualizas la página. Ya detectado, puedes elegir impresora y usar *Probar* + *Guardar*.\n" +
      "4. *Cajón monedero ('Abrir caja registradora'):* Funciona con **QZ Tray** instalado y corriendo en Windows junto a una impresora térmica cuyo nombre contenga `POS`, `Thermal`, `Termic`, `Receipt` o `80`.\n\n" +
      "B) CONFIGURACIÓN DE TICKET (`/configuracion/ticket`):\n" +
      "1. Ve a *Configuración* → *Ticket*.\n" +
      "2. Puedes cambiar el logo (lápiz sobre imagen) y llenar los **5 campos obligatorios** directamente sobre la vista previa del recibo:\n" +
      "   • Nombre de la empresa\n" +
      "   • NIT / RUC (*Ingrese el RUC*)\n" +
      "   • Dirección fiscal\n" +
      "   • Nombre de la moneda (ej. `PESOS`)\n" +
      "   • Pie de página / Agradecimiento (ej. `¡Gracias por su compra!`)\n" +
      "3. Haz clic en el botón *Guardar* arriba del ticket.\n\n" +
      "C) SERIALIZACIÓN DE COMPROBANTES (`/configuracion/serealizacion`):\n" +
      "1. Asegúrate de tener una **caja abierta** en *Vender* (`/pos`) (si está cerrada saldrá la ventana *Caja cerrada* con botón *De acuerdo*).\n" +
      "2. Ve a *Configuración* → *Serialización*.\n" +
      "3. En la tabla ves *Comprobante*, *Serie*, *Correlativo* y la casilla *Por default* (puedes marcar la casilla *Por default* de cualquiera para volverlo el comprobante predeterminado de tu sucursal).\n" +
      "4. Para cambiar numeración, haz clic en el *lápiz* de la fila → edita *Cantidad de numeros* (mínimo 1), *Correlativo* (mínimo 0) y *Serie* (se convierte a MAYÚSCULAS) mirando la vista previa arriba → clic en *Guardar*.",
    campos_formulario: [
      {
        campo: "Imprimir directo (Impresoras)",
        tipo: "switch",
        obligatorio: false,
        valor_defecto: "OFF recomendado",
        nota: "IMPORTANTE: dejar en OFF para que abra el PDF/impresión en cada venta.",
      },
      {
        campo: "Nombre, NIT/RUC, Dirección, Moneda, Pie de página (Ticket)",
        tipo: "5 campos texto",
        obligatorio: true,
        valor_defecto: "Datos actuales",
        nota: "Los 5 son obligatorios para guardar el Ticket.",
      },
      {
        campo: "Cantidad de numeros / Correlativo / Serie (Serialización)",
        tipo: "número / número / texto",
        obligatorio: true,
        valor_defecto: "Actuales",
        nota: "Requiere caja abierta para entrar a la pantalla.",
      },
    ],
    trampas_y_errores:
      "• ⚠️ *TRAMPA CRÍTICA — 'Al cobrar ya no imprime ningún ticket':* Revisa *Configuración → Impresoras*! Si alguien encendió el switch *Imprimir directo* (ON), actualmente el POS no dispara la ventana emergente de impresión al cobrar. Apaga *Imprimir directo* (déjalo en OFF) y volverá a imprimir el ticket.\n" +
      "• *'Me sale Caja cerrada al entrar a Serialización':* Primero entra a *Vender* (`/pos`), apertura tu caja, y luego ya puedes entrar a *Serialización*.\n" +
      "• *'No se pudo abrir la caja registradora':* Verifica que **QZ Tray** esté abierto en la barra de tareas de Windows y que la impresora térmica esté conectada y encendida.\n" +
      "• *No se pueden crear comprobantes nuevos desde Serialización:* Esa pantalla solo edita serie/correlativo/default de los comprobantes ya existentes.",
    preguntas_frecuentes:
      "• *¿Puedo reimprimir un ticket viejo desde el celular?* No, la generación de PDF desde *Movimientos de Caja* o *Historial de Créditos* está restringida únicamente a computador (PC).",
    prioridad: 8,
  },
  {
    slug: "pos-dashboard-movimientos-perfil",
    sistema: "SoftCreate POS",
    modulo: "Dashboard, Movimientos de Caja, Mi Perfil y Comisionista",
    ruta_app: "/dashboard",
    titulo:
      "Cómo usar el Dashboard, desbloquear Ganancias/Invertido, ver Movimientos de Caja, reimprimir tickets y editar Mi Perfil",
    resumen:
      "Guía de Dashboard (`/dashboard`), Movimientos de Caja por fecha (`/configuracion/movimientoscaja`), Mi Perfil (`/miperfil`) y campo Comisionista exclusivo para The Gloss Club.",
    keywords: [
      "dashboard",
      "ganancias",
      "invertido",
      "candado",
      "borroso",
      "difuminado",
      "top 5",
      "top 10",
      "movimientos de caja",
      "reimprimir ticket",
      "ver venta",
      "mi perfil",
      "foto perfil",
      "comisionista",
      "gloss club",
      "filtrar fechas",
    ],
    prerrequisitos:
      "Para desbloquear *Ganancias* o *Tot. Invertido* en el Dashboard se requieren los permisos operativos *Ver ganancias* y *Ver invertido*.",
    preguntas_diagnosticas:
      "¿Quieres consultar ventas/ganancias en el Dashboard, reimprimir un ticket en Movimientos de Caja, o actualizar tus datos en Mi Perfil?",
    pasos_detallados:
      "A) DASHBOARD (`/dashboard`):\n" +
      "1. En el menú izquierdo, haz clic en *Dashboard*.\n" +
      "2. Por defecto carga los datos de *Hoy*. Arriba puedes elegir entre 7 filtros: *Todo*, *Últimos 7 días*, *Últimos 30 días*, *Últimos 12 meses*, *Hoy*, *Por día* (muestra calendario de 1 día) o *Limpiar* (ojo: al limpiar deja de cargar hasta elegir otro filtro).\n" +
      "3. Tarjetas superiores: *Cant. Ventas*, *Tot. ventas*, *Ganancias* y *Tot. Invertido*:\n" +
      "   • *Ganancias* y *Tot. Invertido* aparecen **difuminadas con candado** por privacidad. Haz clic en el botón con candado *Ver ganancias* o *Ver dinero invertido* para revelarlas (requiere permiso del usuario).\n" +
      "4. Debajo ves el gráfico de *Total ventas*, *Top 5* por cantidad vendida, tabla en vivo *Movimientos caja* y *Top 10 PMV* (por monto).\n\n" +
      "B) MOVIMIENTOS DE CAJA Y COMPROBANTES CLICABLES (`/configuracion/movimientoscaja`):\n" +
      "1. Ve a *Configuración* → *Movimientos de Caja* (o botón *Flujo de Caja* desde Inicio).\n" +
      "2. Filtra por fecha (por defecto muestra *Hoy*) y revisa los movimientos (`Venta`, `Ingreso`, `Salida`, `Apertura`, `Anticipo`, `Devolución anticipo`).\n" +
      "3. TODAS las filas tienen ícono de *recibo* (`mdi:receipt-text-outline`) en la columna *Ticket*: si es *Venta* abre el ticket de venta (`TicketModal`); si es *Ingreso*, *Salida*, *Apertura*, *Anticipo* o *Devolución anticipo* abre el comprobante detallado (`TicketMovimientoModal`) con fecha/hora exacta, cajero, sucursal, caja, método de pago, descripción y botón *Imprimir PDF* (solo desde PC).\n\n" +
      "C) MI PERFIL (`/miperfil`):\n" +
      "1. Menú izquierdo → *Mi perfil*.\n" +
      "2. Cambia tu foto tocando el ícono de lápiz sobre el avatar, edita *Nombres*, *Número de Identidad* o *Celular* (*Email* es solo lectura) y haz clic en *GUARDAR CAMBIOS*.\n\n" +
      "D) COMISIONISTA (solo empresa The Gloss Club):\n" +
      "• En la pantalla de cobro aparece un desplegable *Comisionista:* debajo de *Cliente* para asignar qué usuario/especialista realizó el servicio y que quede impreso en el ticket (`COMIS:`).",
    campos_formulario: [
      {
        campo: "Filtros de fecha (Dashboard y Movimientos de Caja)",
        tipo: "7 botones + calendario",
        obligatorio: false,
        valor_defecto: "Hoy",
        nota: "Todo, 7 días, 30 días, 12 meses, Hoy, Por día, Limpiar.",
      },
      {
        campo: "Nombres / Número de Identidad / Celular (Mi Perfil)",
        tipo: "texto / número / número",
        obligatorio: true,
        valor_defecto: "Datos actuales",
        nota: "Email está deshabilitado (no editable).",
      },
    ],
    trampas_y_errores:
      "• *'Ganancias' o 'Tot. Invertido' salen borrosas:* No es un error — haz clic sobre el botón con candado (*Ver ganancias* / *Ver dinero invertido*). Si te dice *No tienes permiso*, pide al administrador que te active ese permiso en *Configuración → Usuarios*.\n" +
      "• *'Le di a Limpiar en fechas y ya no muestra nada':* Al presionar *Limpiar* se borra el rango; selecciona *Hoy*, *Últimos 7 días* o *Todo* para volver a cargar.\n" +
      "• *Imprimir PDF desde los comprobantes solo funciona en computador (PC):* En celular o tablet puedes ver la vista previa completa del comprobante, pero al tocar *Imprimir PDF* aparece aviso de que solo está disponible en PC.",
    preguntas_frecuentes:
      "• *¿Cómo sé si una venta tuvo descuento desde Movimientos de Caja?* Mira la columna *Descripción* o abre el ícono de recibo de esa venta: allí aparece el subtotal, el descuento y el total cobrado.",
    prioridad: 7,
  },
  {
    slug: "pos-inicio-sesion-roles",
    sistema: "SoftCreate POS",
    modulo: "Inicio de Sesión y Roles",
    ruta_app: "/login",
    titulo:
      "Cómo iniciar sesión en SoftCreate POS (Super Administrador, Empleado e Invitado)",
    resumen:
      "Los 3 modos de acceso en `/login`: Super Administrador (contraseña de acceso + Google), Empleado (correo + contraseña creados en Usuarios) e Invitado (cuenta demostrativa comunitaria).",
    keywords: [
      "login",
      "iniciar sesion",
      "entrar",
      "clave",
      "contrasena",
      "superadmin",
      "super administrador",
      "empleado",
      "invitado",
      "google",
      "no puedo entrar",
      "correo y contrasena no validos",
    ],
    prerrequisitos: "Tener acceso a `softcreatepos.com`.",
    preguntas_diagnosticas:
      "¿Con cuál perfil estás intentando entrar: *Super Administrador* (dueño con Google), *Empleado* (correo y contraseña) o *Invitado*?",
    pasos_detallados:
      "1. Abre `softcreatepos.com/login` (arriba a la derecha tienes el botón sol/luna para cambiar modo claro/oscuro).\n" +
      "2. Elige una de las 3 tarjetas:\n" +
      "   • *Super Administrador* (*Crea y gestiona tu empresa*):\n" +
      "     1) Escribe el código numérico en *Contraseña de acceso* y clic en *Verificar*.\n" +
      "     2) Cuando apruebe, haz clic en el botón *Google* y elige tu cuenta de Google.\n" +
      "   • *Empleado* (*Vende y haz crecer tu negocio*):\n" +
      "     1) Escribe el *Correo* y la *Contraseña* que el administrador te creó en *Configuración → Usuarios*.\n" +
      "     2) Haz clic en *Ingresar*.\n" +
      "   • *Invitado* (*Cuenta comunitaria*):\n" +
      "     1) Haz clic en el botón *Invitado* para entrar directo a la cuenta de prueba sin afectar negocios reales.\n" +
      "• En cualquiera de los modos, si te equivocaste de tarjeta, haz clic en *Volver* (arriba a la izquierda).",
    campos_formulario: [
      {
        campo: "Contraseña de acceso (Super Administrador)",
        tipo: "password numérico",
        obligatorio: true,
        valor_defecto: "",
        nota: "PIN de acceso antes de mostrar el botón Google.",
      },
      {
        campo: "Correo / Contraseña (Empleado)",
        tipo: "texto / password",
        obligatorio: true,
        valor_defecto: "",
        nota: "Credenciales creadas en Configuración → Usuarios.",
      },
    ],
    trampas_y_errores:
      "• *Error 'Correo y ontraseña no son validos':* Verifica que no haya espacios al final del correo y que estés entrando por *Empleado* (no por Super Admin). Si olvidaste la contraseña del empleado, el administrador debe revisarlo o contactar a Johan Calderón (3116025328).\n" +
      "• *No sabes la 'Contraseña de acceso' de Super Admin:* Es el código de seguridad para dueños; si lo necesitas o eres cliente nuevo, contacta a Johan Calderón (3116025328).",
    preguntas_frecuentes:
      "• *¿Los empleados entran con Google?* No, los empleados entran con *Correo* y *Contraseña* en la tarjeta *Empleado*.",
    prioridad: 7,
  },
  {
    slug: "pos-navegacion-general",
    sistema: "SoftCreate POS",
    modulo: "Navegación, Inicio, Tema Oscuro/Claro, Modo Navidad y Conexión",
    ruta_app: "/",
    titulo:
      "Cómo moverse por SoftCreate POS, cambiar tema claro/oscuro, desactivar Navidad, cerrar sesión y entender alertas de conexión",
    resumen:
      "Guía básica para principiantes: dónde está cada botón del menú lateral/móvil, pantalla de Inicio, cambio de tema sol/luna, copo de nieve de Navidad, indicador de conexión abajo a la derecha, página Sin Permiso y cerrar sesión.",
    keywords: [
      "menu",
      "donde esta",
      "navegacion",
      "inicio",
      "home",
      "modo oscuro",
      "modo claro",
      "tema",
      "navidad",
      "nieve",
      "quitar nieve",
      "copo de nieve",
      "cerrar sesion",
      "salir",
      "sin conexion",
      "conexion lenta",
      "sin permiso",
      "acceso restringido",
    ],
    prerrequisitos: "Haber iniciado sesión en SoftCreate POS.",
    preguntas_diagnosticas:
      "¿Estás desde computador o desde celular? ¿Qué opción o módulo estás buscando?",
    pasos_detallados:
      "• *Menú principal:*\n" +
      "  - En **PC**: barra lateral izquierda (puedes expandirla o contraerla con el botón circular de flecha `>` arriba a la derecha de la barra).\n" +
      "  - En **celular**: toca las 3 rayitas (menú hamburguesa) arriba a la izquierda.\n" +
      "  - Enlaces principales: *Inicio* (`/`), *Dashboard* (`/dashboard`), *Vender* (`/pos`), *Inventario* (`/inventario`), y abajo *Configuración* (`/configuracion`) y *Mi perfil* (`/miperfil`).\n" +
      "• *Cambiar modo claro / oscuro:* Toca el botón de *Sol / Luna* en la parte inferior del menú lateral (se guarda automáticamente en tu perfil).\n" +
      "• *Activar o desactivar decoraciones / nieve de Navidad (en diciembre):* Toca el botón con ícono de *copo de nieve* en el menú lateral (o arriba a la derecha en Login).\n" +
      "• *Cerrar sesión:* En la parte inferior del menú lateral haz clic en *Cerrar sesión* → confirma con el botón rojo *Sí, cerrar sesión*.\n" +
      "• *Indicador de conexión (esquina inferior derecha):* Verde (*Conexión estable*), amarillo (*Conexión lenta*), rojo (*Conexión muy mala* o *Sin conexión* + barra roja arriba).",
    campos_formulario: [],
    trampas_y_errores:
      "• *Me salió 'Acceso Restringido' (`/sin-permiso`):* Tu usuario no tiene activado el permiso de ese módulo. Pídele al administrador que entre a *Configuración → Usuarios*, edite tu usuario y marque esa casilla.\n" +
      "• *Me salió 'Página en Construcción':* La URL escrita no existe; haz clic en el botón para volver al *Inicio*.",
    preguntas_frecuentes:
      "• *¿Cómo oculto la nieve o personajes navideños si me distraen?* Presiona el ícono de *copo de nieve* en la barra lateral (solo aparece durante diciembre).\n" +
      "• *¿Dónde están Clientes, Créditos, Productos, Impresoras, Usuarios y Empresa?* Todos están dentro de *Configuración* en el menú lateral izquierdo (excepto *Inventario*, que tiene su propio botón directo en el menú lateral).",
    prioridad: 6,
  },
  {
    slug: "pos-errores-preguntas-basicas",
    sistema: "SoftCreate POS",
    modulo: "Solución de Problemas y Preguntas Básicas de SoftCreate POS",
    ruta_app: "/pos",
    titulo:
      "Guía rápida de solución de errores frecuentes y dudas básicas en SoftCreate POS",
    resumen:
      "Respuestas directas a los errores más comunes y preguntas básicas de usuarios nuevos en SoftCreate POS.",
    keywords: [
      "error",
      "problema",
      "no funciona",
      "no sirve",
      "no aparece",
      "no me deja",
      "ayuda",
      "como hago",
      "se trabo",
      "no carga",
      "no encuentro",
      "perdi",
      "no puedo cobrar",
      "no imprime",
      "descuadre",
      "stock insuficiente",
    ],
    prerrequisitos: "",
    preguntas_diagnosticas:
      "¿Qué mensaje exacto te aparece en pantalla? Si puedes, mándame una foto o captura de tu pantalla para ver exactamente qué está pasando y guiarte paso a paso.",
    pasos_detallados:
      "DIAGNÓSTICO RÁPIDO DE LOS PROBLEMAS MÁS FRECUENTES:\n" +
      "1. *'Al cobrar en Credito la venta queda sin cliente o no suma la deuda':* Faltó seleccionar al cliente en el *lápiz azul* junto a *Cliente* Y/O faltó presionar el botón amarillo *¿Fiado? Presiona* → elegir cliente → *Guardar* (con mouse) ANTES de dar *Cobrar (Enter)*.\n" +
      "2. *'No aparece el botón de cobrar en el celular':* El botón verde *Cobrar* está abajo al lado del total; al tocarlo despliega los métodos de pago.\n" +
      "3. *'No encuentro Abonar Crédito en el celular':* Ese botón solo existe en la barra inferior de computador (escritorio >= 1200px).\n" +
      "4. *'Al cobrar no sale el ticket / no imprime nada':* Ve a *Configuración → Impresoras* y verifica que *Imprimir directo* esté **APAGADO (OFF)**.\n" +
      "5. *'Edité un crédito y le borró lo que debía el cliente':* Al editar un crédito con deuda, SIEMPRE hay que encender *¿Crédito antiguo?* antes de guardar.\n" +
      "6. *'No puedo editar el stock en Productos':* Una vez creado el stock de un almacén, solo se suma o resta desde *Inventario* (`/inventario`) en el menú izquierdo.\n" +
      "7. *'No me sale ningún movimiento en Inventario':* Debes escribir y **seleccionar** un producto en el buscador *...buscar*.\n" +
      "8. *'Dice No tienes permiso para hacer esta acción':* El administrador debe activar *Cobrar venta*, *Ver ganancias* o *Ver invertido* en *Configuración → Usuarios*.\n" +
      "9. *'Cerré la caja y se me cerró la sesión':* Es normal, el sistema cierra sesión automáticamente al finalizar el turno.\n" +
      "10. *'No me deja abrir Serialización':* Primero debes abrir tu caja en *Vender* (`/pos`).\n" +
      "11. *'El indicador de abajo a la derecha está rojo':* Tu internet está caído o muy lento; revisa el Wi-Fi antes de cobrar.\n" +
      "12. *'Cómo quito la nieve / decoraciones de Navidad':* Toca el botón con ícono de *copo de nieve* en la parte inferior del *menú lateral izquierdo* (en celular abre las 3 rayitas arriba a la izquierda; en la pantalla de Login está arriba a la derecha junto al sol/luna).\n" +
      "13. *'Ganancias o Tot. Invertido salen borrosas con candado':* Es por privacidad; haz clic sobre el botón con candado *Ver ganancias* o *Ver dinero invertido* (requiere permiso *Ver ganancias* o *Ver invertido* en *Configuración → Usuarios*).",
    campos_formulario: [],
    trampas_y_errores:
      "Si el error es un fallo de base de datos, pantalla en blanco que no se corrige recargando, o necesitas corregir/anular una venta o eliminar un crédito existente, escalar al ingeniero Johan Calderón (3116025328).",
    preguntas_frecuentes:
      "• *¿Puedo usar SoftCreate POS desde el celular?* Sí, puedes vender, ver Dashboard, consultar créditos e inventario; solo *Abonar Crédito* y la reimpresión de PDFs desde historiales requieren computador (PC).",
    prioridad: 7,
  },
  {
    slug: "softcreate-facturacion-planes-pagos",
    sistema: "SoftCreate General",
    modulo: "Facturación, Suscripciones, Planes y Pagos SoftCreate",
    ruta_app: "WhatsApp / Correo",
    titulo:
      "Reglas de facturación 20-a-20, Índice de Consumo ($100k–$250k), planes con descuento, Primer Mes Gratis y pagos",
    resumen:
      "Reglas oficiales de cobro de suscripción SoftCreate: corte 20 al 20 (mes vencido), tarifa dinámica $100.000 a $250.000 COP, planes Trimestral (-5%), Semestral (-10%), Anual (-16,7% / pagas 10 meses), Primer Mes Gratis, pagos Nequi/Corresponsal (3116025328) y Efectivo.",
    keywords: [
      "factura",
      "suscripcion",
      "mensualidad",
      "plan",
      "trimestral",
      "semestral",
      "anual",
      "descuento",
      "indice de consumo",
      "cuanto cuesta",
      "precio",
      "nequi",
      "corresponsal",
      "efectivo",
      "mes gratis",
      "suspension",
      "3116025328",
    ],
    prerrequisitos: "",
    preguntas_diagnosticas:
      "Para clientes que preguntan por su factura puntual, usa SIEMPRE la herramienta `consultar_factura_y_desglose` o `cotizar_planes_suscripcion` (nunca inventes montos).",
    pasos_detallados:
      "• *Ciclo 20 al 20 (mes vencido):* Del 21 del mes anterior al 20 del mes actual se cobra a nombre del mes vencido (ej. del 21 nov al 20 dic = Noviembre). Desde el día 21 ya corre el mes nuevo.\n" +
      "• *Fechas de envío (Correo + WhatsApp):* Día 20 emisión; Días 25 y 28 recordatorio SOLO si sigue pendiente; Día 2 alerta de suspensión para el Día 3.\n" +
      "• *Índice de Consumo ($100.000 piso a $250.000 techo COP):* Ventas mes (45%, est. 250) + Cierres caja (30%, est. 50) + Sucursales extra (10%, base 1, est. +2) + Cajas extra (7%, base 1, est. +2) + Almacenes extra (4%, base 1, est. +2) + Usuarios extra (4%, base 2, est. +4). Fórmula: `M = $100.000 + ($150.000 × I)`.\n" +
      "• *Planes con descuento (pago el mismo día):* Trimestral `-5%` (`M×3×0.95`), Semestral `-10%` (`M×6×0.90`), Anual `-16,7%` (pagas 10 meses = `M×10`). Mientras esté prepagado no llegan facturas mensuales.\n" +
      "• *Primer Mes Gratis:* Empresas nuevas disfrutan 30 días $0; si piden plan con descuento de una vez, se reserva para después de medir el consumo del primer mes.\n" +
      "• *Pagos:* Nequi / Corresponsal al *3116025328* enviando foto nítida del comprobante por este chat para sello *PAGADO* automático; o *Efectivo* dando valor, empresa, fecha y a quién entregó para confirmación con Johan Calderón (3116025328).",
    campos_formulario: [],
    trampas_y_errores:
      "Nunca apruebes un pago en efectivo sola ni inventes cifras sin llamar a las herramientas de consulta.",
    preguntas_frecuentes:
      "• *¿Cuál es el contacto del programador / soporte técnico nivel 2?* Ingeniero Johan Calderón al WhatsApp/Teléfono 3116025328 (con Johan directamente, llámalo solo 'Johan').",
    prioridad: 5,
  },
];
