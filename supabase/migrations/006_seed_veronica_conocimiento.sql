INSERT INTO public.veronica_conocimiento_sistema (
  slug, sistema, modulo, ruta_app, titulo, resumen, keywords,
  prerrequisitos, preguntas_diagnosticas, pasos_detallados,
  campos_formulario, trampas_y_errores, preguntas_frecuentes,
  captura_guia_url, captura_guia_caption, prioridad, activo, updated_at
) VALUES (
  $s$pos-venta-credito-fiado$s$,
  $sys$SoftCreate POS$sys$,
  $mod$POS - Venta a Crédito / Fiado$mod$,
  $rt$/pos$rt$,
  $tit$Cómo hacer una venta a Crédito / Fiado paso a paso (sin que quede cliente null ni deuda sin cargar)$tit$,
  $res$Flujo exacto y obligatorio para fiar o vender a crédito en SoftCreate POS. Requiere tener al cliente creado y con cupo de crédito asignado antes, seleccionar al cliente en el lápiz azul, registrar el fiado en el botón amarillo '¿Fiado? Presiona' -> Guardar (con mouse, NO Enter), y por último presionar el botón verde 'Cobrar (Enter)'.$res$,
  ARRAY[$kw$credito$kw$, $kw$fiado$kw$, $kw$fiar$kw$, $kw$venta a credito$kw$, $kw$hacer un credito$kw$, $kw$hacer fiado$kw$, $kw$fiado presiona$kw$, $kw$lapiz$kw$, $kw$cliente null$kw$, $kw$confirmar venta$kw$, $kw$cobrar credito$kw$, $kw$registrar fiado$kw$, $kw$pantalla cobro$kw$, $kw$estoy aca que hago$kw$, $kw$venta armada$kw$, $kw$ya tengo la venta$kw$, $kw$deuda cliente$kw$, $kw$anotar fiado$kw$, $kw$cobrar enter$kw$]::text[],
  $pre$ANTES de cobrar una venta a crédito DEBEN cumplirse 2 prerrequisitos obligatorios:
1) El cliente DEBE estar creado en *Configuración → Clientes* (`/configuracion/clientes`).
2) Ese cliente DEBE tener un cupo de crédito creado en *Configuración → Créditos* (`/configuracion/creditos`). Si no tiene crédito creado allí, NO aparecerá en el buscador de *Registrar fiado*.
3) La caja debe estar abierta y los productos ya agregados al carrito en *Vender* (`/pos`).$pre$,
  $diag$OBLIGATORIO preguntar antes de mandar al usuario directo a cobrar (a menos que ya lo haya confirmado):
1) ¿Ya tienes creado a ese cliente en *Configuración → Clientes*?
2) ¿Ya le creaste su cupo de crédito en *Configuración → Créditos*?
3) Si el usuario dice 'estoy aquí / ya tengo la venta armada' sin mandar foto, pídele si puede enviar una captura/foto de su pantalla para decirle exacto dónde dar clic.
Si respondió que NO tiene cliente o NO tiene crédito, primero enséñale a crear el cliente (slug `pos-clientes-proveedores`), luego a crear el crédito (slug `pos-creditos-gestion`), y después ya los pasos de volver a la venta y cobrar el fiado.$diag$,
  $pas$FLUJO COMPLETO 100% EXACTO PARA VENTA A CRÉDITO / FIADO:
FASE A — Verificar prerrequisitos (si aún no los tiene):
  • Si NO tiene cliente creado: ir al menú izquierdo → *Configuración* → *Clientes* → botón *Nuevo* → llenar los 5 campos obligatorios (*Nombre*, *Dirección*, *Telefono*, *Email*, *C.C*; *NIT* es opcional) → clic en *Guardar*.
  • Si NO tiene crédito/cupo creado: ir a *Configuración* → *Créditos* → botón *Nuevo* → abrir la lista *Clientes:* y elegir al cliente real (¡ojo que por defecto viene seleccionado el primero, normalmente 'Generico'!) → escribir el *Cupo Maximo* → si ya debía algo antes, encender *¿Crédito antiguo?* y escribir cuánto debe en *Debe...*; si es nuevo dejarlo apagado → clic en *Guardar*.
FASE B — Volver a la venta armada en *Vender* (`/pos`):
  1. Con los productos ya en el carrito, en el panel derecho de métodos de pago haz clic en el botón *Credito* (en celular/tablet toca primero el botón verde *Cobrar* abajo para desplegar los métodos de pago y luego *Credito*). Se abrirá la pantalla de cobro con la etiqueta fucsia/morada *Credito* arriba a la derecha.
  2. *(Solo si vas a aplicar descuento)* Hazlo ANTES de registrar el fiado: escribe el descuento en *Descuentos: (% / $)* y presiona el botón verde *Guardar*. Nunca apliques descuento después de guardar el fiado porque quedaría descuadrada la deuda.
  3. *Asignar al cliente en la factura/venta (para que no quede Cliente vacío/null):* En la parte superior donde dice *Cliente*, haz clic en el *ícono del lápiz azul celeste* (`✏️`) al lado de *Cliente*. Se abre el buscador (*Buscar...*), escribe el nombre del cliente y haz clic sobre su nombre para seleccionarlo. Verifica que su nombre aparezca escrito al lado del lápiz.
  4. *Cargar la deuda al crédito (OBLIGATORIO):* Haz clic en el *botón amarillo* que dice *¿Fiado? Presiona* (está justo encima del botón verde *Cobrar (Enter)*).
  5. Se abre la ventana *Registrar fiado*:
     • Haz clic en el buscador *...buscar*, escribe el nombre del cliente y **haz clic en su nombre de la lista** (solo salen clientes con crédito creado en *Configuración → Créditos*).
     • Revisa que aparezcan su *Nombre*, *Credito máximo aprobado* y *Credito disponible*.
     • *(Opcional)* Escribe una nota en *Observacion (Opcional)*.
     • Haz clic **con el mouse** en el botón verde *Guardar* (⚠️ NO presiones la tecla Enter en este paso).
     • Espera el mensaje verde *'🎉 ¡Registro guardado correctamente! ✨'* y que la ventana *Registrar fiado* se cierre sola.
  6. *Paso final — Cobrar la venta:* Ahora sí, de vuelta en la pantalla de cobro, haz clic en el *botón verde* *Cobrar (Enter)* (o presiona Enter) para confirmar la venta, generar el comprobante y ver el aviso *¡Cobro Exitoso!*.$pas$,
  $jb$[{"campo":"Tipo de comprobante (botones arriba, ej. Factura / Notas / Ticket)","tipo":"botones","obligatorio":true,"valor_defecto":"Comprobante por defecto","nota":"Puedes cambiar entre Factura/Notas/Ticket antes de cobrar."},{"campo":"Cliente + botón lápiz azul celeste (✏️)","tipo":"buscador emergente","obligatorio":true,"valor_defecto":"Vacío (null)","nota":"OBLIGATORIO darle clic al lápiz y elegir al cliente para que la venta y el ticket NO queden sin cliente (null)."},{"campo":"Descuentos: (% / $) + botón Guardar","tipo":"texto + botón","obligatorio":false,"valor_defecto":"0","nota":"Si aplica descuento, guardarlo ANTES de presionar '¿Fiado? Presiona'."},{"campo":"Botón amarillo '¿Fiado? Presiona'","tipo":"botón acción","obligatorio":true,"valor_defecto":"N/A","nota":"Abre el modal 'Registrar fiado' para cargar el valor al cupo del cliente."},{"campo":"Buscador '...buscar' (en Registrar fiado)","tipo":"lista buscable","obligatorio":true,"valor_defecto":"Ninguno","nota":"Solo muestra clientes con crédito ya creado en Configuración → Créditos. El botón Guardar sigue deshabilitado hasta elegirlo."},{"campo":"Observacion (Opcional) (en Registrar fiado)","tipo":"texto","obligatorio":false,"valor_defecto":"Vacío","nota":"Nota opcional sobre el fiado."},{"campo":"Botón verde 'Guardar' (en Registrar fiado)","tipo":"botón submit","obligatorio":true,"valor_defecto":"Deshabilitado sin cliente","nota":"Hacer clic con el mouse (NO usar tecla Enter)."},{"campo":"Botón verde 'Cobrar (Enter)'","tipo":"botón confirmación final","obligatorio":true,"valor_defecto":"Activo","nota":"Se presiona DE ÚLTIMO, después de haber elegido cliente en el lápiz Y haber guardado el fiado."}]$jb$::jsonb,
  $tr$⚠️ TRAMPAS CRÍTICAS DEL SISTEMA (siempre advertir al usuario):
1. *Dar clic directo a 'Cobrar (Enter)' sin usar el lápiz ni '¿Fiado? Presiona':* El sistema NO bloquea el cobro porque Restante aparece en $0. Si le das Cobrar directo, la venta queda marcada como Credito pero con Cliente NULL (vacío) y **NO se le carga la deuda al crédito del cliente**.
2. *Son DOS selectores de cliente separados:* Elegir al cliente en el lápiz azul SOLO pone su nombre en la venta/ticket; elegirlo dentro de *Registrar fiado* SOLO carga la deuda al crédito. Hay que elegirlo en AMBOS sitios.
3. *NO presionar la tecla Enter dentro del buscador de clientes ni dentro de 'Registrar fiado':* La pantalla de cobro tiene un atajo global en la tecla Enter y podría disparar *Cobrar* antes de guardar el fiado. Usa clic del mouse en *Guardar*.
4. *Aplicar descuento después de guardar el fiado:* El fiado registra el valor total que había en ese instante. Si aplicas descuento después, la deuda y la venta quedan con valores distintos.
5. *No aparece el cliente en 'Registrar fiado':* Significa que ese cliente aún no tiene un cupo creado en *Configuración → Créditos*.
6. *No aparece el botón amarillo '¿Fiado? Presiona':* Solo aparece cuando el método de pago elegido se llama exactamente *Credito* (sin tilde). Además, *Credito* no está disponible dentro de *Mixto*.
7. *Dentro de la pantalla de cobro NO existen botones para cambiar de método de pago ni existe ningún botón llamado 'Pagar':* Si ya ves la etiqueta rosada/fucsia *Credito* arriba a la derecha o el botón amarillo *¿Fiado? Presiona* abajo, YA estás 100% dentro de un cobro a *Crédito / Fiado*. Si querías cobrar de contado (Efectivo/Nequi), debes hacer clic en *Volver* (abajo a la derecha) y elegir otro método en el panel derecho del POS.
8. *Cuidado con hacer clic dos veces en '¿Fiado? Presiona' → 'Guardar':* Si lo guardas dos veces en la misma venta, se duplica el cargo en el crédito del cliente.
9. *Si dice Credito disponible: '-'*: Cuando el disponible es exactamente $0, el sistema muestra un guion '-' (no tiene cupo disponible).$tr$,
  $faq$• *¿Si ya estoy en la pantalla de cobro de Credito y no he creado al cliente, pierdo la venta?* Puedes dar clic en *Volver* (abajo a la derecha con flecha izquierda) — tu venta sigue armada en el carrito mientras vas a *Configuración → Clientes* y *Configuración → Créditos* (⚠️ ojo: NO cierres sesión ni recargues la página completa porque al recargar o iniciar se limpian ventas pendientes incompletas).
• *¿Puedo pagar una parte en efectivo y fiar el resto con Mixto?* No directamente desde *Mixto*, porque el sistema excluye *Credito* de la pantalla de *Mixto*. Tendrías que fiar la venta completa y luego registrar un *Abonar Crédito* en efectivo por el valor que pagó.
• *¿Qué hago si ya presioné Cobrar por error sin registrar el fiado?* El cobro ya se guardó sin cargar la deuda; puedes registrar la diferencia o pedir soporte a Johan Calderón (3116025328) si necesitas corregir la venta en BD.$faq$,
  NULL,
  NULL,
  10,
  TRUE,
  NOW()
)
ON CONFLICT (slug) DO UPDATE SET
  sistema = EXCLUDED.sistema,
  modulo = EXCLUDED.modulo,
  ruta_app = EXCLUDED.ruta_app,
  titulo = EXCLUDED.titulo,
  resumen = EXCLUDED.resumen,
  keywords = EXCLUDED.keywords,
  prerrequisitos = EXCLUDED.prerrequisitos,
  preguntas_diagnosticas = EXCLUDED.preguntas_diagnosticas,
  pasos_detallados = EXCLUDED.pasos_detallados,
  campos_formulario = EXCLUDED.campos_formulario,
  trampas_y_errores = EXCLUDED.trampas_y_errores,
  preguntas_frecuentes = EXCLUDED.preguntas_frecuentes,
  captura_guia_url = COALESCE(EXCLUDED.captura_guia_url, public.veronica_conocimiento_sistema.captura_guia_url),
  captura_guia_caption = COALESCE(EXCLUDED.captura_guia_caption, public.veronica_conocimiento_sistema.captura_guia_caption),
  prioridad = EXCLUDED.prioridad,
  activo = TRUE,
  updated_at = NOW();

INSERT INTO public.veronica_conocimiento_sistema (
  slug, sistema, modulo, ruta_app, titulo, resumen, keywords,
  prerrequisitos, preguntas_diagnosticas, pasos_detallados,
  campos_formulario, trampas_y_errores, preguntas_frecuentes,
  captura_guia_url, captura_guia_caption, prioridad, activo, updated_at
) VALUES (
  $s$pos-clientes-proveedores$s$,
  $sys$SoftCreate POS$sys$,
  $mod$Clientes y Proveedores$mod$,
  $rt$/configuracion/clientes$rt$,
  $tit$Cómo crear, buscar, editar y eliminar Clientes y Proveedores$tit$,
  $res$Gestión del directorio de Clientes (`/configuracion/clientes`) y Proveedores (`/configuracion/proveedores`). Ambos usan el mismo formulario con 5 campos obligatorios y 1 opcional (NIT).$res$,
  ARRAY[$kw$cliente$kw$, $kw$clientes$kw$, $kw$crear cliente$kw$, $kw$nuevo cliente$kw$, $kw$agregar cliente$kw$, $kw$registrar cliente$kw$, $kw$proveedor$kw$, $kw$proveedores$kw$, $kw$crear proveedor$kw$, $kw$cc$kw$, $kw$cedula$kw$, $kw$nit$kw$, $kw$generico$kw$, $kw$editar cliente$kw$, $kw$eliminar cliente$kw$]::text[],
  $pre$Tener permiso de acceso al módulo *Clientes* o *Proveedores* en tu usuario.$pre$,
  $diag$¿Quieres crear un cliente nuevo, editar uno que ya existe, o estás teniendo algún error al guardar (por ejemplo un campo obligatorio)?$diag$,
  $pas$CREAR UN CLIENTE (o PROVEEDOR):
1. En el menú lateral izquierdo, haz clic en *Configuración* (ícono de engranaje).
2. Haz clic en la tarjeta *Clientes* (o *Proveedores* si es proveedor).
3. Arriba a la derecha, haz clic en el botón *Nuevo* (ícono `+`).
4. Se abre la ventana *Registrar nuevo cliente* (o *Registrar nuevo proveedor*). Llena los campos:
   • *Nombre* (OBLIGATORIO): nombre completo del cliente.
   • *Dirección* (OBLIGATORIO): dirección física (si no tiene, puedes escribir un dato corto como 'No registra' o el barrio).
   • *Telefono* (OBLIGATORIO): SOLO NÚMEROS (sin espacios, sin guiones ni '+').
   • *Email* (OBLIGATORIO): correo válido con `@` (ej. `cliente@correo.com`).
   • *C.C* (OBLIGATORIO): número de cédula, SOLO NÚMEROS.
   • *Identificador Empresa (NIT) (Opcional)*: solo números, puedes dejarlo vacío (se guarda como '-').
5. Haz clic en el botón verde *Guardar* (ícono de disquete). Verás el mensaje *'Todo salió bien, la información quedó guardada correctamente y ya está disponible 🤗'*.

BUSCAR, EDITAR O ELIMINAR:
• *Buscar:* escribe en la barra *Buscar...* (busca SOLO por *Nombre*, no por cédula ni teléfono).
• *Editar:* clic en el ícono de *lápiz verde* (`✏️`) en la fila del cliente → cambia los datos → *Guardar*.
• *Eliminar:* clic en el ícono de *basurero rojo* (`🗑️`) → confirma con *Si, eliminar*.$pas$,
  $jb$[{"campo":"Nombre","tipo":"texto","obligatorio":true,"valor_defecto":"","nota":"Se capitaliza automáticamente la primera letra."},{"campo":"Dirección","tipo":"texto","obligatorio":true,"valor_defecto":"","nota":"Obligatorio. Muestra 'Campo requerido' si queda vacío."},{"campo":"Telefono","tipo":"número","obligatorio":true,"valor_defecto":"","nota":"Solo dígitos (no acepta guiones ni espacios)."},{"campo":"Email","tipo":"email","obligatorio":true,"valor_defecto":"","nota":"Debe tener formato de correo válido con @."},{"campo":"C.C","tipo":"número","obligatorio":true,"valor_defecto":"","nota":"Solo dígitos (sin puntos ni guiones)."},{"campo":"Identificador Empresa (NIT) (Opcional)","tipo":"número","obligatorio":false,"valor_defecto":"-","nota":"Único campo opcional del formulario."}]$jb$::jsonb,
  $tr$• *Los 5 primeros campos son OBLIGATORIOS:* Si dejas vacío *Dirección*, *Telefono*, *Email* o *C.C*, el formulario NO guarda y marca *Campo requerido*.
• *Telefono, C.C y NIT son numéricos:* Si intentas poner espacios, guiones o letras, el campo no te deja escribirlos.
• *No se puede editar ni eliminar 'Generico':* El cliente *Generico* es obligatorio del sistema y muestra error si intentas modificarlo o borrarlo.
• *La búsqueda solo busca por Nombre:* No encuentra clientes si escribes su cédula o celular.
• *Ojo al editar apenas entras a la página:* Si entras directo a Clientes y editas un registro sin haber abierto antes *Nuevo*, puede aparecer el título incompleto ('Editar '). Si notas algo raro al editar, abre *Nuevo*, ciérralo con la X y vuelve a darle editar.
• *La tabla no muestra Teléfono ni Email:* Solo muestra columnas *Nombre*, *Dirección*, *C.C*, *Identificador de empresa* y *Estado*.$tr$,
  $faq$• *¿Qué pongo en Email si mi cliente no tiene correo?* Como el campo *Email* es obligatorio y valida formato de correo, puedes escribir uno genérico como `sincorreo@cliente.com`.
• *¿Crear el cliente ya le da crédito para fiarle?* NO. Después de crear al cliente en *Clientes*, tienes que ir a *Configuración → Créditos* y asignarle su *Cupo Maximo*.$faq$,
  NULL,
  NULL,
  9,
  TRUE,
  NOW()
)
ON CONFLICT (slug) DO UPDATE SET
  sistema = EXCLUDED.sistema,
  modulo = EXCLUDED.modulo,
  ruta_app = EXCLUDED.ruta_app,
  titulo = EXCLUDED.titulo,
  resumen = EXCLUDED.resumen,
  keywords = EXCLUDED.keywords,
  prerrequisitos = EXCLUDED.prerrequisitos,
  preguntas_diagnosticas = EXCLUDED.preguntas_diagnosticas,
  pasos_detallados = EXCLUDED.pasos_detallados,
  campos_formulario = EXCLUDED.campos_formulario,
  trampas_y_errores = EXCLUDED.trampas_y_errores,
  preguntas_frecuentes = EXCLUDED.preguntas_frecuentes,
  captura_guia_url = COALESCE(EXCLUDED.captura_guia_url, public.veronica_conocimiento_sistema.captura_guia_url),
  captura_guia_caption = COALESCE(EXCLUDED.captura_guia_caption, public.veronica_conocimiento_sistema.captura_guia_caption),
  prioridad = EXCLUDED.prioridad,
  activo = TRUE,
  updated_at = NOW();

INSERT INTO public.veronica_conocimiento_sistema (
  slug, sistema, modulo, ruta_app, titulo, resumen, keywords,
  prerrequisitos, preguntas_diagnosticas, pasos_detallados,
  campos_formulario, trampas_y_errores, preguntas_frecuentes,
  captura_guia_url, captura_guia_caption, prioridad, activo, updated_at
) VALUES (
  $s$pos-creditos-gestion$s$,
  $sys$SoftCreate POS$sys$,
  $mod$Créditos (Cupos, Historial y Tickets)$mod$,
  $rt$/configuracion/creditos$rt$,
  $tit$Cómo crear un crédito (cupo), editarlo sin borrar deuda y ver historial de ventas y abonos$tit$,
  $res$Administración de cupos de crédito en `/configuracion/creditos`, historial de ventas fiadas y abonos, reimpresión de tickets de crédito y advertencias críticas al editar o eliminar.$res$,
  ARRAY[$kw$creditos$kw$, $kw$crear credito$kw$, $kw$asignar cupo$kw$, $kw$cupo maximo$kw$, $kw$credito antiguo$kw$, $kw$editar credito$kw$, $kw$borrar credito$kw$, $kw$eliminar credito$kw$, $kw$historial credito$kw$, $kw$ver ventas a credito$kw$, $kw$saldo actual$kw$, $kw$credito disponible$kw$, $kw$debe$kw$]::text[],
  $pre$El cliente DEBE estar creado previamente en *Configuración → Clientes* (`/configuracion/clientes`). No se pueden crear clientes desde la pantalla de Créditos.$pre$,
  $diag$¿El cliente ya está creado en *Configuración → Clientes*? ¿Quieres crearle un cupo nuevo, modificar su cupo actual o revisar su historial de ventas y abonos?$diag$,
  $pas$CREAR UN CRÉDITO (ASIGNAR CUPO):
1. Ve a *Configuración* → tarjeta *Créditos* (`/configuracion/creditos`).
2. Haz clic en el botón *Nuevo* (arriba a la derecha, ícono `+`).
3. En la ventana *Registrar nuevo crédito*:
   • Haz clic en el desplegable *Clientes:* y **selecciona al cliente real** (⚠️ por defecto aparece seleccionado el primer cliente de tu lista, normalmente *Generico*; ¡cámbialo!).
   • En *Cupo Maximo*, digita el monto máximo que le apruebas fiar (solo números, ej. `500000`).
   • Switch *¿Crédito antiguo?*:
     - Déjalo **APAGADO** si el cliente empieza en $0 de deuda.
     - Enciéndelo (**ON**) solo si el cliente ya te debía dinero desde antes de usar el sistema; aparecerá el campo *Debe...* para escribir esa deuda inicial (el sistema calcula *Crédito Disponible = Cupo Máximo - Debe*).
4. Haz clic en el botón verde *Guardar*. Verás *'El crédito quedó registrado correctamente 🙌'*.

EDITAR UN CRÉDITO EXISTENTE (¡CUIDADO CON EL SALDO!):
1. Haz clic en el *lápiz verde* (`✏️`) del cliente en la tabla de Créditos.
2. ⚠️ **MUY IMPORTANTE:** Si el cliente tiene *Saldo Actual* mayor a $0, **ENCIENDE el switch *¿Crédito antiguo?*** antes de guardar para que aparezca su deuda en *Debe...* y se conserve.
3. Ajusta el *Cupo Maximo* (o el saldo si hace falta) y clic en *Guardar*.

VER HISTORIAL DE VENTAS FIADAS Y ABONOS (Y REIMPRIMIR TICKET/COMPROBANTE PDF):
1. En la fila del cliente dentro de *Créditos*, haz clic en el ícono de *recibo/factura* (primer ícono en acciones, tooltip *'Ver ventas a crédito'*).
2. Se abre el historial con 2 pestañas: *Ventas* (cargos fiados) y *Abonos* (pagos realizados), ambas con filas clicables e ícono de comprobante.
3. En *Ventas*: haz clic en cualquier fila para abrir el ticket de venta y, desde **computador (PC)**, clic en *Imprimir PDF*.
4. En *Abonos*: haz clic en cualquier abono (tooltip *'Ver comprobante de abono'*) para abrir el comprobante detallado con **fecha y hora exacta**, cliente, método de pago, monto abonado, datos vigentes del crédito (*Crédito máx. aprobado* y *Saldo actual*), observación y botón *Imprimir PDF* (PC).$pas$,
  $jb$[{"campo":"Clientes:","tipo":"lista desplegable (SelectList)","obligatorio":true,"valor_defecto":"Primer cliente de la lista (usualmente Generico)","nota":"¡Siempre cambiar manualmente al cliente deseado!"},{"campo":"Cupo Maximo","tipo":"número","obligatorio":true,"valor_defecto":"","nota":"Monto máximo permitido a crédito."},{"campo":"¿Crédito antiguo?","tipo":"switch (ON/OFF)","obligatorio":false,"valor_defecto":"OFF (apagado)","nota":"Si se enciende, muestra el campo 'Debe...'. Al EDITAR un crédito con deuda, DEBES encenderlo para no borrar el saldo."},{"campo":"Debe... (visible si ¿Crédito antiguo? = ON)","tipo":"número","obligatorio":true,"valor_defecto":"0","nota":"Deuda actual del cliente; descuenta del Crédito Disponible."}]$jb$::jsonb,
  $tr$• ⚠️ *TRAMPA GRAVE AL EDITAR UN CRÉDITO:* Al abrir *Editar crédito*, el switch *¿Crédito antiguo?* siempre arranca APAGADO. Si cambias el *Cupo Maximo* y das *Guardar* sin prender *¿Crédito antiguo?*, el sistema guarda `saldo_actual = 0` y **borra la deuda que llevaba el cliente**! Siempre enciende *¿Crédito antiguo?* al editar si tiene saldo pendiente.
• *No se pueden registrar abonos aquí:* Los abonos a crédito NO se hacen en *Configuración → Créditos*, sino en *Vender* (`/pos`) con el botón inferior *Abonar Crédito* (solo en PC y solo en Efectivo).
• *El desplegable 'Clientes:' NO oculta clientes que ya tienen crédito:* Si el cliente ya tiene un registro en la tabla, edita ese registro en lugar de crear uno duplicado.
• *Error conocido al eliminar crédito:* El botón rojo de basurero en la tabla de Créditos actualmente tiene un fallo técnico interno en el sistema; si necesitas eliminar un crédito, comunícate con Johan Calderón (3116025328).
• *Reimprimir PDF desde historial solo funciona en PC:* En celular o tablet (< 1024px) sale el aviso de que la impresión PDF solo está disponible desde computador.$tr$,
  $faq$• *¿Cómo veo cuánto me debe un cliente?* En *Configuración → Créditos*, busca su nombre en *Buscar...* y mira las columnas *Crédito Máximo*, *Crédito Disponible* y *Saldo Actual* (lo que debe).
• *¿Cómo le recibo un abono a un cliente que me debe?* Ve al menú *Vender* (`/pos`) desde un computador, asegúrate de tener caja abierta y presiona el botón *Abonar Crédito* en la barra inferior.$faq$,
  NULL,
  NULL,
  9,
  TRUE,
  NOW()
)
ON CONFLICT (slug) DO UPDATE SET
  sistema = EXCLUDED.sistema,
  modulo = EXCLUDED.modulo,
  ruta_app = EXCLUDED.ruta_app,
  titulo = EXCLUDED.titulo,
  resumen = EXCLUDED.resumen,
  keywords = EXCLUDED.keywords,
  prerrequisitos = EXCLUDED.prerrequisitos,
  preguntas_diagnosticas = EXCLUDED.preguntas_diagnosticas,
  pasos_detallados = EXCLUDED.pasos_detallados,
  campos_formulario = EXCLUDED.campos_formulario,
  trampas_y_errores = EXCLUDED.trampas_y_errores,
  preguntas_frecuentes = EXCLUDED.preguntas_frecuentes,
  captura_guia_url = COALESCE(EXCLUDED.captura_guia_url, public.veronica_conocimiento_sistema.captura_guia_url),
  captura_guia_caption = COALESCE(EXCLUDED.captura_guia_caption, public.veronica_conocimiento_sistema.captura_guia_caption),
  prioridad = EXCLUDED.prioridad,
  activo = TRUE,
  updated_at = NOW();

INSERT INTO public.veronica_conocimiento_sistema (
  slug, sistema, modulo, ruta_app, titulo, resumen, keywords,
  prerrequisitos, preguntas_diagnosticas, pasos_detallados,
  campos_formulario, trampas_y_errores, preguntas_frecuentes,
  captura_guia_url, captura_guia_caption, prioridad, activo, updated_at
) VALUES (
  $s$pos-abono-credito$s$,
  $sys$SoftCreate POS$sys$,
  $mod$POS - Abonar a Crédito$mod$,
  $rt$/pos$rt$,
  $tit$Cómo registrar un abono o pago a un crédito desde el POS$tit$,
  $res$Los abonos a crédito se registran exclusivamente desde la pantalla Vender (`/pos`) en computador, usando el botón inferior 'Abonar Crédito', únicamente en Efectivo, con ticket de abono e ingreso automático a caja.$res$,
  ARRAY[$kw$abono$kw$, $kw$abonar$kw$, $kw$abonar credito$kw$, $kw$pagar fiado$kw$, $kw$pago de credito$kw$, $kw$cliente paga deuda$kw$, $kw$ticket abono$kw$, $kw$saldar deuda$kw$, $kw$pagar deuda$kw$]::text[],
  $pre$1) Estar en un **computador (pantalla de escritorio)** — el botón *Abonar Crédito* NO aparece en el menú móvil del celular.
2) Tener una **caja abierta** en *Vender* (`/pos`).
3) Que el cliente ya tenga crédito creado en *Configuración → Créditos*.$pre$,
  $diag$¿Estás en computador con la caja ya abierta en *Vender* (`/pos`)? ¿El cliente te va a abonar en Efectivo?$diag$,
  $pas$1. Entra al menú izquierdo → *Vender* (`/pos`) desde un computador (con tu caja abierta).
2. En la **barra inferior** del POS, haz clic en el botón *Abonar Crédito* (ícono de tarjeta, al lado de *Retirar dinero*).
3. Se abre la pantalla *Abonar Crédito*:
   • Verifica que el método *Efectivo* esté resaltado en amarillo (es el único método habilitado para abonos).
   • Haz clic en el desplegable *Clientes:* y **selecciona manualmente al cliente** que va a abonar.
   • Verifica los datos que muestra debajo: *Credito máximo aprobado*, *Credito disponible* y *Debe*.
   • En *Monto:*, escribe el valor que está abonando el cliente (solo números).
   • En *Motivo (Puede ser blanco)*, escribe una nota opcional (ej. 'Abono parcial').
4. Haz clic en el botón verde *Registrar*.
5. El sistema descuenta la deuda, suma el dinero como ingreso en tu caja actual, abre el cajón monedero (si usas QZ Tray), muestra *'El abono al crédito quedó registrado correctamente 🫶'* e imprime el comprobante *ABONAR CRÉDITO* con saldo anterior y nuevo saldo.$pas$,
  $jb$[{"campo":"Método de pago (Efectivo)","tipo":"botón fijo","obligatorio":true,"valor_defecto":"Efectivo seleccionado","nota":"Único método disponible para abonos."},{"campo":"Clientes:","tipo":"lista desplegable (SelectList)","obligatorio":true,"valor_defecto":"Sin seleccionar válido","nota":"OBLIGATORIO abrir la lista y seleccionar al cliente antes de presionar Registrar."},{"campo":"Monto:","tipo":"número","obligatorio":true,"valor_defecto":"","nota":"Valor del abono."},{"campo":"Motivo (Puede ser blanco)","tipo":"texto multilínea","obligatorio":false,"valor_defecto":"","nota":"Observación opcional que aparece en el ticket."}]$jb$::jsonb,
  $tr$• *No encuentras 'Abonar Crédito' en celular o tablet:* En pantallas menores a 1200px (`MenuFlotante`) ese botón NO existe. Debes hacerlo desde un computador (o activar vista de escritorio amplia).
• *Dar clic en 'Registrar' sin haber seleccionado al cliente en 'Clientes:':* El botón *Registrar* NO se deshabilita si no eliges cliente y fallará al guardar. Siempre abre *Clientes:* y selecciona el nombre.
• *Solo acepta Efectivo:* No permite elegir Nequi ni Transferencia en la pantalla de abonos.
• *No valida si abonas más de lo que debe en pantalla:* Revisa el valor de *Debe:* antes de escribir el *Monto:*.$tr$,
  $faq$• *¿El abono se suma al cierre de caja?* Sí, se registra automáticamente como un ingreso de efectivo en el turno de caja abierto y aparece en *Entradas* al hacer el cierre.
• *¿Puedo abonar desde Configuración → Créditos?* No, en *Configuración → Créditos* solo se crean/editan cupos y se consulta el historial.$faq$,
  NULL,
  NULL,
  8,
  TRUE,
  NOW()
)
ON CONFLICT (slug) DO UPDATE SET
  sistema = EXCLUDED.sistema,
  modulo = EXCLUDED.modulo,
  ruta_app = EXCLUDED.ruta_app,
  titulo = EXCLUDED.titulo,
  resumen = EXCLUDED.resumen,
  keywords = EXCLUDED.keywords,
  prerrequisitos = EXCLUDED.prerrequisitos,
  preguntas_diagnosticas = EXCLUDED.preguntas_diagnosticas,
  pasos_detallados = EXCLUDED.pasos_detallados,
  campos_formulario = EXCLUDED.campos_formulario,
  trampas_y_errores = EXCLUDED.trampas_y_errores,
  preguntas_frecuentes = EXCLUDED.preguntas_frecuentes,
  captura_guia_url = COALESCE(EXCLUDED.captura_guia_url, public.veronica_conocimiento_sistema.captura_guia_url),
  captura_guia_caption = COALESCE(EXCLUDED.captura_guia_caption, public.veronica_conocimiento_sistema.captura_guia_caption),
  prioridad = EXCLUDED.prioridad,
  activo = TRUE,
  updated_at = NOW();

INSERT INTO public.veronica_conocimiento_sistema (
  slug, sistema, modulo, ruta_app, titulo, resumen, keywords,
  prerrequisitos, preguntas_diagnosticas, pasos_detallados,
  campos_formulario, trampas_y_errores, preguntas_frecuentes,
  captura_guia_url, captura_guia_caption, prioridad, activo, updated_at
) VALUES (
  $s$pos-cobro-efectivo-mixto-otros$s$,
  $sys$SoftCreate POS$sys$,
  $mod$POS - Pantalla de Cobro (Efectivo, Mixto y Otros Métodos)$mod$,
  $rt$/pos$rt$,
  $tit$Cómo cobrar una venta en Efectivo, Transferencia/Nequi/Tarjeta o Pago Mixto$tit$,
  $res$Uso completo de la pantalla de cobro (PantallaCobro / IngresoCobro): cambio de comprobante, asignación de cliente, billetes/denominaciones de Efectivo, pago exacto, pago Mixto, vuelto, botón Cobrar (Enter) y alertas de stock bajo.$res$,
  ARRAY[$kw$cobrar$kw$, $kw$cobro$kw$, $kw$efectivo$kw$, $kw$vuelto$kw$, $kw$cambio$kw$, $kw$mixto$kw$, $kw$pago mixto$kw$, $kw$nequi$kw$, $kw$transferencia$kw$, $kw$tarjeta$kw$, $kw$denominaciones$kw$, $kw$billetes$kw$, $kw$recibido$kw$, $kw$restante$kw$, $kw$cobrar enter$kw$, $kw$comprobante$kw$, $kw$factura$kw$, $kw$ticket$kw$, $kw$cobro exitoso$kw$]::text[],
  $pre$1) Caja abierta en *Vender* (`/pos`).
2) Al menos 1 producto en el carrito (si está vacío sale el aviso *'Creo que deberías agregar un producto...'*).
3) Tener permiso operativo *Cobrar venta*.$pre$,
  $diag$¿Con qué método va a pagar el cliente (Efectivo, Nequi/Transferencia/Tarjeta, Mixto o Crédito/Fiado)? ¿Estás en computador o en celular?$diag$,
  $pas$1. Con los productos ya en el carrito en *Vender* (`/pos`), elige el método de pago en el panel derecho (en celular/tablet, primero toca el botón verde *Cobrar* abajo para mostrar los métodos).
2. Se abre la pantalla de cobro (la etiqueta fucsia arriba a la derecha indica el método elegido):
   • *(Opcional) Cambiar comprobante:* arriba puedes tocar el botón del comprobante que quieras (ej. *Factura*, *Notas*, *Ticket*).
   • *(Opcional) Asignar cliente y aplicar anticipo:* haz clic en el *lápiz azul celeste* (`✏️`) al lado de *Cliente*, busca su nombre y selecciónalo. Si ese cliente tiene **anticipo / saldo a favor disponible**, aparecerá automáticamente la tarjeta *Anticipo disponible* con el switch *Aplicar anticipo* encendido y el monto a aplicar precargado (puedes editar el monto o apagar el switch si no lo usará hoy). El sistema calcula *Total venta*, *Anticipo aplicado* y *Saldo a cobrar hoy* (si el anticipo cubre el 100%, muestra *Venta cubierta 100% con anticipo: presiona Cobrar* y no exige dinero extra). Nota: el anticipo NO se muestra si elegiste *Credito*.
   • *(Solo empresa The Gloss Club)* Puedes elegir el *Comisionista:* en el desplegable debajo de Cliente.
   • *(Opcional) Descuento:* escribe en *Descuentos: (% / $)* y presiona el botón verde *Guardar*.
3. Según el método elegido (sobre el *Saldo a cobrar hoy*):
   • *EN EFECTIVO* (pantalla ancha estilo libro con 2 lados):
     - *Pago exacto:* si el cliente paga exacto (o el anticipo cubrió el 100%), NO necesitas tocar nada en Recibido; solo haz clic en *Cobrar (Enter)* (o presiona Enter).
     - *Si paga con billete más grande (calcular vuelto):* toca los botones de billetes/monedas en la columna derecha (*Denominaciones*) — cada clic **suma** al campo *Recibido* — o escribe el valor en *Otro monto* y pulsa el botón verde *Agregar* (para reiniciar a $0 usa el botón rojo *Limpiar*). El sistema calcula el *Vuelto* automáticamente.
   • *EN UN SOLO MÉTODO DIGITAL (Nequi, Transferencia, Tarjeta, etc.):*
     - El saldo a cobrar hoy ya viene lleno y bloqueado; *Restante* queda en $0. Solo haz clic en *Cobrar (Enter)*.
   • *EN PAGO MIXTO (ej. parte Efectivo + parte Nequi):*
     - Aparece un campo numérico por cada método habilitado (excepto *Mixto* y *Credito*).
     - Escribe cuánto paga en cada método hasta que *Restante* sea `$ 0` (si sobrepasa en Efectivo, calcula *Vuelto*; los métodos digitales NO pueden superar el saldo a cobrar hoy).
4. Haz clic en el botón verde *Cobrar (Enter)* (o presiona Enter).
5. Se abre la ventana de impresión del ticket (`TicketVenta`, que si hubo anticipo imprime *TOTAL DE LA VENTA*, *ANTICIPO APLICADO* y *SALDO PAGADO HOY*) y aparece la tarjeta *¡Cobro Exitoso!* con el *Total de la venta*, *Total pagado* y *Vuelto a entregar* en grande. Presiona *Aceptar y Continuar (Esc)* (o tecla `Esc`).
6. Si algún producto quedó en stock mínimo, saldrá un aviso amarillo *Stock bajo* indicando cuántas unidades quedan.$pas$,
  $jb$[{"campo":"Comprobante (botones superiores)","tipo":"botones","obligatorio":true,"valor_defecto":"Comprobante por defecto","nota":"Muestra serie y correlativo actual (ej. F001-386)."},{"campo":"Cliente (lápiz azul celeste)","tipo":"buscador","obligatorio":false,"valor_defecto":"Vacío","nota":"Opcional en contado; obligatorio en crédito."},{"campo":"Otro monto + Agregar / Limpiar (solo Efectivo)","tipo":"número + botones","obligatorio":false,"valor_defecto":"0 (pago exacto)","nota":"Suma al monto Recibido."},{"campo":"Denominaciones (solo Efectivo)","tipo":"botones de billetes/monedas","obligatorio":false,"valor_defecto":"N/A","nota":"Cada clic acumula ese billete al Recibido."},{"campo":"Campos por método (solo Mixto)","tipo":"números","obligatorio":true,"valor_defecto":"Vacíos","nota":"La suma debe dejar Restante en $0."},{"campo":"Botón 'Volver' (abajo a la derecha)","tipo":"acción","obligatorio":false,"valor_defecto":"N/A","nota":"Regresa al carrito sin cobrar ni perder los productos."}]$jb$::jsonb,
  $tr$• *Aviso 'Falta completar el pago, el restante tiene que ser cero':* En *Mixto* te falta dinero por asignar o pusiste más del total en un método que no es Efectivo.
• *No puedo poner Credito dentro de Mixto:* Por diseño del sistema, *Mixto* excluye *Credito*.
• *Cuidado con la tecla Enter:* Al presionar Enter en la pantalla de cobro, se ejecuta *Cobrar* de inmediato (salvo cuando el cursor está dentro de *Otro monto* o *Descuentos*).
• *Si no imprime el ticket al cobrar:* Revisa en *Configuración → Impresoras* que el switch *Imprimir directo* esté **APAGADO (OFF)** para que abra la ventana de impresión del navegador.$tr$,
  $faq$• *¿Cómo salgo de la pantalla de cobro si el cliente quiere agregar otro producto?* Haz clic en *Volver* (abajo a la derecha, flecha hacia la izquierda); el carrito sigue intacto.
• *¿Dónde pongo notas a una venta normal?* Las ventas normales no tienen campo de notas; solo tienen campo de observación/motivo el *Registrar fiado*, los *Abonos* y las *Entradas/Salidas de caja*.$faq$,
  NULL,
  NULL,
  9,
  TRUE,
  NOW()
)
ON CONFLICT (slug) DO UPDATE SET
  sistema = EXCLUDED.sistema,
  modulo = EXCLUDED.modulo,
  ruta_app = EXCLUDED.ruta_app,
  titulo = EXCLUDED.titulo,
  resumen = EXCLUDED.resumen,
  keywords = EXCLUDED.keywords,
  prerrequisitos = EXCLUDED.prerrequisitos,
  preguntas_diagnosticas = EXCLUDED.preguntas_diagnosticas,
  pasos_detallados = EXCLUDED.pasos_detallados,
  campos_formulario = EXCLUDED.campos_formulario,
  trampas_y_errores = EXCLUDED.trampas_y_errores,
  preguntas_frecuentes = EXCLUDED.preguntas_frecuentes,
  captura_guia_url = COALESCE(EXCLUDED.captura_guia_url, public.veronica_conocimiento_sistema.captura_guia_url),
  captura_guia_caption = COALESCE(EXCLUDED.captura_guia_caption, public.veronica_conocimiento_sistema.captura_guia_caption),
  prioridad = EXCLUDED.prioridad,
  activo = TRUE,
  updated_at = NOW();

INSERT INTO public.veronica_conocimiento_sistema (
  slug, sistema, modulo, ruta_app, titulo, resumen, keywords,
  prerrequisitos, preguntas_diagnosticas, pasos_detallados,
  campos_formulario, trampas_y_errores, preguntas_frecuentes,
  captura_guia_url, captura_guia_caption, prioridad, activo, updated_at
) VALUES (
  $s$pos-descuentos-venta$s$,
  $sys$SoftCreate POS$sys$,
  $mod$POS - Descuentos en la Venta$mod$,
  $rt$/pos$rt$,
  $tit$Cómo aplicar o quitar un descuento por porcentaje (%) o dinero ($) al cobrar$tit$,
  $res$Reglas exactas del campo 'Descuentos: (% / $)' en la pantalla de cobro: detección automática entre % y dinero, botón Guardar obligatorio y botón rojo Quitar.$res$,
  ARRAY[$kw$descuento$kw$, $kw$descuentos$kw$, $kw$porcentaje$kw$, $kw$rebaja$kw$, $kw$descuento dinero$kw$, $kw$quitar descuento$kw$, $kw$no aplica descuento$kw$, $kw$descuento 100$kw$, $kw$guardar descuento$kw$]::text[],
  $pre$Estar dentro de la pantalla de cobro (`PantallaCobro`) en *Vender* (`/pos`).$pre$,
  $diag$¿El descuento que quieres hacer es por porcentaje (ej. 10%) o por un valor fijo en pesos (ej. $5.000)? ¿Ya le diste clic al botón *Guardar* del descuento?$diag$,
  $pas$1. En la pantalla de cobro, ubica el bloque *Descuentos: (% / $)* (en *Efectivo* está abajo a la derecha debajo de los billetes; en los demás métodos está en la columna izquierda).
2. Escribe el descuento siguiendo estas reglas exactas del sistema:
   • *Para porcentaje:* escribe un número del `1` al `100` (ej. `10` o `10%` aplica 10%).
   • *Para valor fijo en dinero:* escribe un número mayor a `100` (ej. `5000`), usa punto de miles (`5.000`) o antepón el signo `$` (`$50`, `$5000`). *(Si quieres descontar menos de $100 en dinero fijo, DEBES escribir `$` adelante, ej. `$50`, si no lo toma como 50%!)*.
3. **OBLIGATORIO:** Haz clic en el botón verde *Guardar* (o presiona Enter estando dentro de ese cuadrito). Solo al presionar *Guardar* verás aparecer *Subtotal*, *Descuento* y el nuevo *Total* rebajado.
4. *Para quitar un descuento:* Haz clic en el botón rojo *Quitar* (o escribe `0` y dale *Guardar*).$pas$,
  $jb$[{"campo":"Descuentos: (% / $)","tipo":"texto numérico","obligatorio":false,"valor_defecto":"0","nota":"1-100 sin $ ni miles = %; >100, con $ o con punto de miles (5.000) = dinero."},{"campo":"Guardar","tipo":"botón verde","obligatorio":true,"valor_defecto":"N/A","nota":"Aplica el descuento al Total a cobrar."},{"campo":"Quitar","tipo":"botón rojo","obligatorio":false,"valor_defecto":"Visible solo si hay descuento","nota":"Restaura el total original sin descuento."}]$jb$::jsonb,
  $tr$• *Escribir el descuento y darle directo a 'Cobrar (Enter)' sin dar clic en 'Guardar':* Si no presionas *Guardar* en el bloque de descuento, el sistema lo ignora y cobra el precio completo.
• *Mezclar `%` y `$`:* Muestra error *'No mezcles % y $ en el mismo descuento'*.
• *Descuento mayor al total o > 100%:* El sistema lo bloquea con mensaje rojo.
• *En ventas a Crédito/Fiado:* SIEMPRE guarda el descuento ANTES de presionar *¿Fiado? Presiona*.$tr$,
  $faq$• *¿Se puede hacer un descuento del 100% ($0)?* Sí, escribe `100` o `100%` y dale *Guardar*. Al cobrar queda registrado un movimiento de $0 con el detalle del descuento.
• *¿El descuento sale en el ticket y en Movimientos de Caja?* Sí, aparece en el ticket (Subtotal, Descuento y Total) y queda anotado en la descripción del movimiento de caja.$faq$,
  NULL,
  NULL,
  8,
  TRUE,
  NOW()
)
ON CONFLICT (slug) DO UPDATE SET
  sistema = EXCLUDED.sistema,
  modulo = EXCLUDED.modulo,
  ruta_app = EXCLUDED.ruta_app,
  titulo = EXCLUDED.titulo,
  resumen = EXCLUDED.resumen,
  keywords = EXCLUDED.keywords,
  prerrequisitos = EXCLUDED.prerrequisitos,
  preguntas_diagnosticas = EXCLUDED.preguntas_diagnosticas,
  pasos_detallados = EXCLUDED.pasos_detallados,
  campos_formulario = EXCLUDED.campos_formulario,
  trampas_y_errores = EXCLUDED.trampas_y_errores,
  preguntas_frecuentes = EXCLUDED.preguntas_frecuentes,
  captura_guia_url = COALESCE(EXCLUDED.captura_guia_url, public.veronica_conocimiento_sistema.captura_guia_url),
  captura_guia_caption = COALESCE(EXCLUDED.captura_guia_caption, public.veronica_conocimiento_sistema.captura_guia_caption),
  prioridad = EXCLUDED.prioridad,
  activo = TRUE,
  updated_at = NOW();

INSERT INTO public.veronica_conocimiento_sistema (
  slug, sistema, modulo, ruta_app, titulo, resumen, keywords,
  prerrequisitos, preguntas_diagnosticas, pasos_detallados,
  campos_formulario, trampas_y_errores, preguntas_frecuentes,
  captura_guia_url, captura_guia_caption, prioridad, activo, updated_at
) VALUES (
  $s$pos-apertura-caja$s$,
  $sys$SoftCreate POS$sys$,
  $mod$POS - Apertura de Caja$mod$,
  $rt$/pos$rt$,
  $tit$Cómo abrir (aperturar) la caja para empezar a vender$tit$,
  $res$Al entrar a Vender (/pos) sin turno abierto aparece la pantalla de selección de cajas disponibles (verdes = libre, rojas = aperturada por otro usuario) con monto base y botones APERTURAR u OMITIR.$res$,
  ARRAY[$kw$abrir caja$kw$, $kw$apertura$kw$, $kw$aperturar$kw$, $kw$aperturar caja$kw$, $kw$base de caja$kw$, $kw$caja libre$kw$, $kw$caja aperturada$kw$, $kw$omitir$kw$, $kw$no me deja vender$kw$, $kw$empezar turno$kw$]::text[],
  $pre$Tener una sucursal y al menos una caja asignada a tu usuario en *Configuración → Usuarios* o *Sucursales y Cajas*.$pre$,
  $diag$¿Al entrar a *Vender* (`/pos`) te aparece una tarjeta verde *(libre)* o roja *(aperturada)*?$diag$,
  $pas$1. En el menú izquierdo, haz clic en *Vender* (`/pos`).
2. Si no tienes turno abierto, verás el título *'Seleccione una caja para poder aperturarla.'* con las tarjetas de tus cajas asignadas:
   • Etiqueta *verde `(libre)`*: disponible para abrir.
   • Etiqueta *roja `(aperturada)`*: ya la tiene abierta otro usuario (muestra *Caja aperturada por: Rol-Usuario*) y no tiene botones.
3. En una caja libre:
   • *Con base en efectivo:* escribe el dinero inicial en el campo *Aperturar caja con:* (`0.00`) y haz clic en el botón *APERTURAR*.
   • *Sin base ($0):* deja el campo vacío o en `0` y haz clic en *OMITIR* (o en *APERTURAR* con `0`).
4. Verás *'La caja se aperturó correctamente 😌'* y entrarás de una vez al Punto de Venta.$pas$,
  $jb$[{"campo":"Aperturar caja con:","tipo":"número","obligatorio":false,"valor_defecto":"0.00","nota":"Base de efectivo inicial con la que arranca el turno."},{"campo":"OMITIR","tipo":"botón","obligatorio":false,"valor_defecto":"N/A","nota":"Abre la caja con base $0 (no escribas monto antes de darle OMITIR)."},{"campo":"APERTURAR","tipo":"botón oscuro/principal","obligatorio":false,"valor_defecto":"N/A","nota":"Abre la caja con el monto escrito."}]$jb$::jsonb,
  $tr$• *Si escribiste un valor y luego te arrepentiste y diste 'OMITIR':* Por un detalle del formulario, borra el número y pon `0` antes de darle *OMITIR* para asegurar que abra en `$0`.
• *Mi caja sale roja `(aperturada)` por otro usuario:* Ese usuario debe cerrar su turno en *Vender → Cerrar caja* antes de que tú puedas abrirla, o debes usar otra caja libre.
• *No me aparece ninguna caja:* Un administrador debe asignarte sucursal y caja en *Configuración → Usuarios* o crear una caja en *Configuración → Sucursales y Cajas*.$tr$,
  $faq$• *¿Puedo entrar a Serialización de Comprobantes sin abrir caja?* No, el sistema muestra *'Caja cerrada'* hasta que abras un turno en *Vender*.$faq$,
  NULL,
  NULL,
  8,
  TRUE,
  NOW()
)
ON CONFLICT (slug) DO UPDATE SET
  sistema = EXCLUDED.sistema,
  modulo = EXCLUDED.modulo,
  ruta_app = EXCLUDED.ruta_app,
  titulo = EXCLUDED.titulo,
  resumen = EXCLUDED.resumen,
  keywords = EXCLUDED.keywords,
  prerrequisitos = EXCLUDED.prerrequisitos,
  preguntas_diagnosticas = EXCLUDED.preguntas_diagnosticas,
  pasos_detallados = EXCLUDED.pasos_detallados,
  campos_formulario = EXCLUDED.campos_formulario,
  trampas_y_errores = EXCLUDED.trampas_y_errores,
  preguntas_frecuentes = EXCLUDED.preguntas_frecuentes,
  captura_guia_url = COALESCE(EXCLUDED.captura_guia_url, public.veronica_conocimiento_sistema.captura_guia_url),
  captura_guia_caption = COALESCE(EXCLUDED.captura_guia_caption, public.veronica_conocimiento_sistema.captura_guia_caption),
  prioridad = EXCLUDED.prioridad,
  activo = TRUE,
  updated_at = NOW();

INSERT INTO public.veronica_conocimiento_sistema (
  slug, sistema, modulo, ruta_app, titulo, resumen, keywords,
  prerrequisitos, preguntas_diagnosticas, pasos_detallados,
  campos_formulario, trampas_y_errores, preguntas_frecuentes,
  captura_guia_url, captura_guia_caption, prioridad, activo, updated_at
) VALUES (
  $s$pos-armar-venta-carrito$s$,
  $sys$SoftCreate POS$sys$,
  $mod$POS - Armar Venta, Catálogo, Escáner, Venta Manual y Carrito$mod$,
  $rt$/pos$rt$,
  $tit$Cómo buscar y agregar productos al carrito, usar código de barras, venta manual, cambiar cantidades y borrar productos$tit$,
  $res$Operación diaria del POS (`/pos`): barra superior de cantidad y buscador/escáner, catálogo rápido (Más vendidos y Categorías), venta manual de precio libre (VENTA_MANUAL), edición de cantidades, eliminación de ítems o venta completa, almacén alterno por falta de stock y pestañas en celular.$res$,
  ARRAY[$kw$armar venta$kw$, $kw$agregar producto$kw$, $kw$buscar producto$kw$, $kw$codigo de barras$kw$, $kw$escaner$kw$, $kw$pistola$kw$, $kw$catalogo$kw$, $kw$mas vendidos$kw$, $kw$venta manual$kw$, $kw$precio libre$kw$, $kw$cantidad$kw$, $kw$borrar producto$kw$, $kw$quitar producto$kw$, $kw$eliminar venta$kw$, $kw$carrito$kw$, $kw$sin stock$kw$, $kw$almacen alterno$kw$, $kw$abrir caja registradora$kw$, $kw$celular$kw$, $kw$movil$kw$]::text[],
  $pre$Tener la caja abierta en *Vender* (`/pos`). Para venta manual (precio libre), debe existir el producto reservado `VENTA_MANUAL` en la empresa.$pre$,
  $diag$¿Estás agregando productos con lector de código de barras, escribiendo el nombre, usando el catálogo rápido o haciendo una venta de precio libre? ¿Estás en PC o celular?$diag$,
  $pas$FORMAS DE AGREGAR PRODUCTOS AL CARRITO (en *Vender* `/pos`):
1. *Cambiar cantidad antes de agregar:* En la barra superior izquierda escribe el número en *Cantidad...* (siempre vuelve a `1` después de agregar un producto).
2. *Por buscador de texto:* Escribe el nombre en el campo *Buscar* → se despliega la lista con ícono de caja → haz clic sobre el producto (⚠️ NO uses la tecla Flecha Abajo en el buscador; haz clic con el mouse).
3. *Con lector de código de barras:* Con el cursor en *Buscar*, escanea el código; si cumple el mínimo de dígitos configurado en *Configuración → Empresa → Básico → Cantidad de codigo*, se agrega automáticamente al carrito.
4. *Desde el Catálogo Rápido (panel izquierdo en PC; en celular toca la pestaña 'Catálogo rápido' arriba):*
   • Arriba ves *Más vendidos* (con botón *Top* / *Ver menos* para expandir hasta 8).
   • Abajo ves *Categorías* y un buscador rápido *Filtrar...* (busca por nombre, categoría, código de barras o código interno). Haz clic en una categoría y luego clic en la tarjeta del producto para agregarlo.
5. *Venta Manual / Precio libre (barra superior derecha):*
   • Escribe un texto opcional en *Nombre (opcional)* (si lo dejas vacío sale *'Ítem manual'*).
   • Escribe el valor en *Precio libre* y presiona *Enter* o el botón verde `+`.

MODIFICAR O BORRAR PRODUCTOS DEL CARRITO (*Detalle de la venta*, centro en PC o pestaña *Venta actual* en celular):
• Sumar/restar de a 1: botones `-` y `+` de la fila.
• Escribir una cantidad exacta: clic en el *lápiz verde* (`✏️`) junto al número → escribe la cantidad → presiona *Enter* o haz clic fuera.
• Quitar 1 solo producto: clic en el botón *basurero rojo* (`🗑️`) de esa fila.
• Cancelar / limpiar TODA la venta actual: botón rojo *Eliminar venta* en la barra inferior (en celular, botón circular `^` abajo al centro → *Eliminar venta*). ⚠️ Borra inmediato sin pedir confirmación.

SI SALE 'SIN EXISTENCIAS EN ALMACÉN ACTUAL' (`SelectAlmacen`):
• Cuando un producto no tiene stock en tu almacén principal, se abre automáticamente una ventana mostrando otros almacenes de la misma sucursal que SÍ tienen unidades; haz clic en el almacén con stock para agregarlo desde ahí (los de otras sucursales solo se muestran como consulta).

ABRIR CAJÓN MONEDERO MANUALMENTE:
• Botón *Abrir caja registradora* en la barra superior (requiere QZ Tray activo e impresora térmica configurada).$pas$,
  $jb$[{"campo":"Cantidad...","tipo":"número (min 1)","obligatorio":false,"valor_defecto":"1","nota":"Se reinicia a 1 tras agregar cada producto."},{"campo":"Buscar","tipo":"búsqueda / código de barras","obligatorio":false,"valor_defecto":"","nota":"Auto-enfocado al abrir POS y tras cobrar."},{"campo":"Nombre (opcional) + Precio libre + botón '+'","tipo":"texto + número + botón verde","obligatorio":false,"valor_defecto":"Ítem manual","nota":"Precio debe ser > 0 y la empresa debe tener el producto VENTA_MANUAL."},{"campo":"Filtrar... (en Catálogo)","tipo":"texto","obligatorio":false,"valor_defecto":"","nota":"Filtra productos en memoria por nombre, categoría o códigos."}]$jb$::jsonb,
  $tr$• *No presionar Flecha Abajo (↓) en el buscador superior:* Existe un detalle en el buscador que falla si presionas Flecha Abajo; selecciona el producto haciendo clic con el mouse.
• *Buscar por número corto (ej. 4 dígitos) en el buscador superior no muestra resultados:* Si escribes 3 o más dígitos pero menos que *Cantidad de codigo* (configurado en Empresa), el buscador superior no consulta el servidor. Usa el buscador *Filtrar...* del Catálogo izquierdo o ajusta *Cantidad de codigo* en *Configuración → Empresa → Básico*.
• *Error 'No existe un producto de venta manual configurado':* Tu empresa no tiene el producto interno `VENTA_MANUAL`; avisa a Johan Calderón (3116025328).
• *'Eliminar venta' NO pregunta confirmación:* Apenas le das clic vacía todo el carrito.
• *No hay botón manual para cambiar de almacén en el POS:* El sistema usa el primer almacén de la sucursal y solo abre la ventana de almacén alterno cuando se agota el stock.$tr$,
  $faq$• *¿Dónde veo lo que llevo agregado en el celular?* En la parte superior del POS hay dos pestañas: *Catálogo rápido* y *Venta actual* (con el número de productos en verde).
• *¿Cómo cambio el precio de un producto al momento de vender?* No se edita el precio unitario en la fila; usa un descuento en la pantalla de cobro o usa *Precio libre* en la barra superior.$faq$,
  NULL,
  NULL,
  8,
  TRUE,
  NOW()
)
ON CONFLICT (slug) DO UPDATE SET
  sistema = EXCLUDED.sistema,
  modulo = EXCLUDED.modulo,
  ruta_app = EXCLUDED.ruta_app,
  titulo = EXCLUDED.titulo,
  resumen = EXCLUDED.resumen,
  keywords = EXCLUDED.keywords,
  prerrequisitos = EXCLUDED.prerrequisitos,
  preguntas_diagnosticas = EXCLUDED.preguntas_diagnosticas,
  pasos_detallados = EXCLUDED.pasos_detallados,
  campos_formulario = EXCLUDED.campos_formulario,
  trampas_y_errores = EXCLUDED.trampas_y_errores,
  preguntas_frecuentes = EXCLUDED.preguntas_frecuentes,
  captura_guia_url = COALESCE(EXCLUDED.captura_guia_url, public.veronica_conocimiento_sistema.captura_guia_url),
  captura_guia_caption = COALESCE(EXCLUDED.captura_guia_caption, public.veronica_conocimiento_sistema.captura_guia_caption),
  prioridad = EXCLUDED.prioridad,
  activo = TRUE,
  updated_at = NOW();

INSERT INTO public.veronica_conocimiento_sistema (
  slug, sistema, modulo, ruta_app, titulo, resumen, keywords,
  prerrequisitos, preguntas_diagnosticas, pasos_detallados,
  campos_formulario, trampas_y_errores, preguntas_frecuentes,
  captura_guia_url, captura_guia_caption, prioridad, activo, updated_at
) VALUES (
  $s$pos-entradas-salidas-dinero$s$,
  $sys$SoftCreate POS$sys$,
  $mod$POS - Entradas y Salidas de Dinero Multimétodo$mod$,
  $rt$/pos$rt$,
  $tit$Cómo registrar ingresos (entradas) o retiros/gastos (salidas) en caja con cualquier método de pago (diseño 2 columnas)$tit$,
  $res$Registro multimétodo de dinero que entra o sale sin ser venta (gastos, domicilios, transferencias, aportes) en el nuevo diseño de 2 columnas (`PantallaIngresoSalidaDinero`), permitiendo cualquier método activo excepto Crédito y Mixto, con ticket imprimible y reflejo separado en Cierre de Caja.$res$,
  ARRAY[$kw$ingresar dinero$kw$, $kw$retirar dinero$kw$, $kw$entrada dinero$kw$, $kw$salida dinero$kw$, $kw$multimetodo$kw$, $kw$dos columnas$kw$, $kw$gasto caja$kw$, $kw$gasto nequi$kw$, $kw$retiro caja$kw$, $kw$retiro nequi$kw$, $kw$egreso$kw$, $kw$ingreso caja$kw$, $kw$sacar plata$kw$, $kw$meter plata$kw$]::text[],
  $pre$Tener la caja abierta en *Vender* (`/pos`).$pre$,
  $diag$¿Vas a registrar un ingreso (entrada) o un retiro/gasto (salida), y por qué método de pago (Efectivo, Nequi, Transferencia, etc.)?$diag$,
  $pas$1. En *Vender* (`/pos`), abre la pantalla:
   • *En PC (barra inferior):* botón verde *Ingresar dinero* (flecha abajo) o *Retirar dinero* (flecha arriba).
   • *En celular/tablet:* toca el botón circular `^` abajo al centro → elige *Ingresar dinero* o *Retirar dinero*.
2. Se abre la ventana *Ingresar dinero a caja* (acento verde) o *Retirar dinero de caja* (acento rojo) en **diseño de 2 columnas**:
   • *Columna izquierda (*Método de pago*):* muestra todos los métodos de pago activos de tu empresa **excepto *Credito* y *Mixto*** (con contador `N disponibles` y *Efectivo* preseleccionado por defecto). Haz clic en el método correspondiente (ej. *Efectivo*, *Nequi*, *Transferencia*, *Daviplata*, etc.).
   • *Columna derecha (formulario):* verifica el cuadro *Método seleccionado:*, escribe el valor en *Monto:* (obligatorio, admite decimales) y escribe el detalle en *Motivo (Puede ser blanco)* (muy recomendado para que salga claro en el cierre y en el comprobante).
3. Haz clic en el botón *Registrar ingreso* (verde) o *Registrar retiro* (rojo).
4. El sistema guarda el movimiento, abre el cajón monedero si aplica, muestra confirmación e imprime el ticket de *ENTRADA* o *SALIDA*.
• *Cómo afecta el Cierre de Caja:* si elegiste *Efectivo*, suma o resta al *Dinero en caja (Efectivo)* físico esperado; si elegiste otro método (ej. *Nequi* o *Transferencia*), aparece agrupado aparte en la sección *Movimientos no-venta en otros métodos* con su *Neto* por método sin descuadrar tu conteo físico de billetes.$pas$,
  $jb$[{"campo":"Método de pago (columna izquierda)","tipo":"grilla de botones multimétodo","obligatorio":true,"valor_defecto":"Efectivo (o primer método permitido)","nota":"Permite todos los métodos de la empresa EXCEPTO Credito y Mixto."},{"campo":"Monto:","tipo":"número (step 0.01)","obligatorio":true,"valor_defecto":"","nota":"Obligatorio ('Campo requerido')."},{"campo":"Motivo (Puede ser blanco)","tipo":"textarea","obligatorio":false,"valor_defecto":"","nota":"Si queda vacío, en el cierre aparece 'Sin detalle'."},{"campo":"Botón 'Registrar ingreso' / 'Registrar retiro'","tipo":"botón verde / rojo","obligatorio":true,"valor_defecto":"N/A","nota":"Guarda el movimiento e imprime el comprobante."}]$jb$::jsonb,
  $tr$• *No aparecen 'Credito' ni 'Mixto' en la columna izquierda:* Están excluidos a propósito porque una entrada/salida directa de caja siempre ocurre sobre un método real.
• *Registrar por error un gasto de Nequi en Efectivo:* Fíjate siempre en el cuadro *Método seleccionado:* arriba del formulario en la columna derecha antes de guardar, porque si queda en *Efectivo* te afectará el conteo físico de caja al cerrar turno.
• *¿Dónde veo después el comprobante de ese ingreso o retiro?* En *Configuración → Movimientos de Caja*, haciendo clic en el ícono de recibo de esa fila para verlo con fecha/hora exacta o imprimir PDF.$tr$,
  $faq$• *¿Los ingresos o retiros en Nequi o Transferencia descuadran mi efectivo físico al cerrar caja?* No; en *Cerrar caja* salen separados en la tarjeta *Movimientos no-venta en otros métodos* y no alteran el *Efectivo en caja*.$faq$,
  NULL,
  NULL,
  9,
  TRUE,
  NOW()
)
ON CONFLICT (slug) DO UPDATE SET
  sistema = EXCLUDED.sistema,
  modulo = EXCLUDED.modulo,
  ruta_app = EXCLUDED.ruta_app,
  titulo = EXCLUDED.titulo,
  resumen = EXCLUDED.resumen,
  keywords = EXCLUDED.keywords,
  prerrequisitos = EXCLUDED.prerrequisitos,
  preguntas_diagnosticas = EXCLUDED.preguntas_diagnosticas,
  pasos_detallados = EXCLUDED.pasos_detallados,
  campos_formulario = EXCLUDED.campos_formulario,
  trampas_y_errores = EXCLUDED.trampas_y_errores,
  preguntas_frecuentes = EXCLUDED.preguntas_frecuentes,
  captura_guia_url = COALESCE(EXCLUDED.captura_guia_url, public.veronica_conocimiento_sistema.captura_guia_url),
  captura_guia_caption = COALESCE(EXCLUDED.captura_guia_caption, public.veronica_conocimiento_sistema.captura_guia_caption),
  prioridad = EXCLUDED.prioridad,
  activo = TRUE,
  updated_at = NOW();

INSERT INTO public.veronica_conocimiento_sistema (
  slug, sistema, modulo, ruta_app, titulo, resumen, keywords,
  prerrequisitos, preguntas_diagnosticas, pasos_detallados,
  campos_formulario, trampas_y_errores, preguntas_frecuentes,
  captura_guia_url, captura_guia_caption, prioridad, activo, updated_at
) VALUES (
  $s$pos-anticipos-saldos-favor$s$,
  $sys$SoftCreate POS$sys$,
  $mod$POS - Anticipos y Saldos a Favor$mod$,
  $rt$/pos$rt$,
  $tit$Cómo registrar un anticipo o devolver saldo a favor de un cliente en SoftCreate POS$tit$,
  $res$Módulo 'Anticipos' dentro de Vender (`/pos`, `PantallaAnticipos.jsx`): pestañas 'Registrar anticipo' y 'Devolver anticipo' para clientes registrados (nunca Generico), con cualquier método activo excepto Crédito y Mixto, saldo a favor por cliente, ticket automático y registro en Movimientos de caja y Movimientos de anticipos.$res$,
  ARRAY[$kw$anticipo$kw$, $kw$anticipos$kw$, $kw$saldo a favor$kw$, $kw$registrar anticipo$kw$, $kw$devolver anticipo$kw$, $kw$devolucion anticipo$kw$, $kw$abono anticipado$kw$, $kw$separar pedido$kw$, $kw$cliente con saldo$kw$, $kw$pantalla anticipos$kw$, $kw$boton anticipos$kw$]::text[],
  $pre$1) Tener una **caja abierta** en *Vender* (`/pos`).
2) El cliente DEBE estar registrado previamente en *Configuración → Clientes* (`/configuracion/clientes`). El cliente *Generico* está bloqueado para anticipos.$pre$,
  $diag$¿El cliente ya está creado en *Configuración → Clientes*? ¿Vas a *Registrar anticipo* nuevo o a *Devolver anticipo* de un saldo existente?$diag$,
  $pas$*(Importante: NO existe `/configuracion/anticipos`. Los anticipos se registran y devuelven desde *Vender* → botón *Anticipos*, y el historial/auditoría con tickets se consulta en *Configuración → Movimientos de anticipos* `/configuracion/movimientosanticipos`).*

ABRIR LA PANTALLA DE ANTICIPOS (en *Vender* `/pos`):
• *En computador (PC):* haz clic en el botón morado *Anticipos* (ícono de billetera) en la barra inferior.
• *En celular / tablet:* toca el botón circular `^` abajo al centro → toca *Anticipos*.

A) REGISTRAR UN ANTICIPO (pestaña morada *Registrar anticipo*):
1. Selecciona el *Método de pago* (aparecen todos los métodos activos **excepto *Credito* y *Mixto***; el seleccionado se resalta en amarillo, por defecto *Efectivo*).
2. En *Cliente:*, haz clic en el buscador (*Buscar o seleccionar cliente registrado...*), busca por nombre o cédula y **haz clic en el cliente** (si ya tenía saldo a favor, lo verás en el recuadro *Saldo a favor actual:*).
3. Escribe el valor en *Monto del anticipo:* (debe ser mayor a 0).
4. *(Opcional)* Escribe el detalle en *Motivo / Observación (opcional):* (ej. 'Anticipo para alisado o pedido').
5. Haz clic en el botón verde *Registrar anticipo*.
6. El sistema suma el valor al saldo a favor del cliente, registra el ingreso en caja con ese método de pago, queda auditado en *Movimientos de anticipos* e imprime el *TicketAnticipo* con saldo anterior y saldo nuevo.

B) DEVOLVER UN ANTICIPO (pestaña roja *Devolver anticipo*):
1. Haz clic en la pestaña *Devolver anticipo*.
2. Selecciona el *Método de pago* por el cual devuelves el dinero (cualquier método activo excepto *Credito* y *Mixto*).
3. En *Cliente con saldo:*, elige al cliente (solo salen clientes con saldo disponible > $0). Al seleccionarlo, el campo *Monto a devolver:* se llena automáticamente con todo su saldo disponible (puedes reducirlo para devolución parcial, nunca superarlo).
4. *(Opcional)* Escribe el motivo en *Motivo / Observación (opcional):*.
5. Haz clic en el botón rojo *Confirmar devolución*.
• Nota en pantalla: *si el cliente desea conservar el dinero como saldo a favor para una futura compra, NO registres devolución.*$pas$,
  $jb$[{"campo":"Pestañas Registrar anticipo / Devolver anticipo","tipo":"botones morado / rojo","obligatorio":true,"valor_defecto":"Registrar anticipo","nota":"Al cambiar de pestaña se limpia el formulario."},{"campo":"Método de pago","tipo":"grilla de botones (resaltado amarillo)","obligatorio":true,"valor_defecto":"Efectivo","nota":"Todos los métodos activos EXCEPTO Credito y Mixto."},{"campo":"Cliente: / Cliente con saldo:","tipo":"BuscadorList","obligatorio":true,"valor_defecto":"Vacío","nota":"Excluye Generico. En Devolver solo muestra clientes con saldo > $0."},{"campo":"Monto del anticipo: / Monto a devolver:","tipo":"número (step 0.01)","obligatorio":true,"valor_defecto":"Vacío (en devolver se precarga el saldo completo)","nota":"Mayor a 0; en devolución no puede superar el saldo disponible."},{"campo":"Motivo / Observación (opcional):","tipo":"textarea","obligatorio":false,"valor_defecto":"","nota":"Se imprime en el comprobante y se ve en Movimientos de anticipos."}]$jb$::jsonb,
  $tr$• *No existe `/configuracion/anticipos`:* Los anticipos se registran y devuelven **exclusivamente** desde *Vender* (`/pos`) → botón *Anticipos*. El historial se consulta en *Configuración → Movimientos de anticipos*.
• *No aparece el cliente en el buscador de Anticipos:* Primero debes crearlo en *Configuración → Clientes* (`/configuracion/clientes`). Además, *Generico* está bloqueado.
• *No aparecen Credito ni Mixto:* No se permiten para registrar ni devolver anticipos.
• *Si cancelaron una cita en SoftBook con anticipo:* Decide con el cliente si prefiere devolución (usa *Devolver anticipo*) o dejarlo como saldo a favor para otra fecha (no registres devolución; el saldo queda guardado automáticamente).$tr$,
  $faq$• *¿Cómo uso después el anticipo del cliente cuando venga a pagar?* En *Vender* (`/pos`), arma la venta, elige cualquier método de pago (excepto *Credito*), haz clic en el **lápiz azul** junto a *Cliente* y selecciónalo: aparecerá sola la tarjeta *Anticipo disponible* con *Aplicar anticipo* encendido.
• *¿El anticipo afecta la caja de hoy?* Sí: si fue en *Efectivo* suma a *Anticipos recibidos (Efectivo)* en el cierre de hoy; si fue por *Nequi* u otro método aparece en *Movimientos no-venta en otros métodos*.$faq$,
  NULL,
  NULL,
  10,
  TRUE,
  NOW()
)
ON CONFLICT (slug) DO UPDATE SET
  sistema = EXCLUDED.sistema,
  modulo = EXCLUDED.modulo,
  ruta_app = EXCLUDED.ruta_app,
  titulo = EXCLUDED.titulo,
  resumen = EXCLUDED.resumen,
  keywords = EXCLUDED.keywords,
  prerrequisitos = EXCLUDED.prerrequisitos,
  preguntas_diagnosticas = EXCLUDED.preguntas_diagnosticas,
  pasos_detallados = EXCLUDED.pasos_detallados,
  campos_formulario = EXCLUDED.campos_formulario,
  trampas_y_errores = EXCLUDED.trampas_y_errores,
  preguntas_frecuentes = EXCLUDED.preguntas_frecuentes,
  captura_guia_url = COALESCE(EXCLUDED.captura_guia_url, public.veronica_conocimiento_sistema.captura_guia_url),
  captura_guia_caption = COALESCE(EXCLUDED.captura_guia_caption, public.veronica_conocimiento_sistema.captura_guia_caption),
  prioridad = EXCLUDED.prioridad,
  activo = TRUE,
  updated_at = NOW();

INSERT INTO public.veronica_conocimiento_sistema (
  slug, sistema, modulo, ruta_app, titulo, resumen, keywords,
  prerrequisitos, preguntas_diagnosticas, pasos_detallados,
  campos_formulario, trampas_y_errores, preguntas_frecuentes,
  captura_guia_url, captura_guia_caption, prioridad, activo, updated_at
) VALUES (
  $s$pos-aplicacion-anticipo-cobro$s$,
  $sys$SoftCreate POS$sys$,
  $mod$POS - Aplicación Automática de Anticipo al Cobrar$mod$,
  $rt$/pos$rt$,
  $tit$Cómo aplicar automáticamente el anticipo / saldo a favor de un cliente al cobrar una venta$tit$,
  $res$En `IngresoCobro.jsx`, al elegir un cliente con saldo a favor mediante el lápiz azul (en cualquier método excepto Crédito), aparece automáticamente la tarjeta 'Anticipo disponible' con el switch 'Aplicar anticipo' activo, descuenta del total para cobrar hoy solo la diferencia y desglosa todo en TicketVenta.$res$,
  ARRAY[$kw$aplicar anticipo$kw$, $kw$usar anticipo$kw$, $kw$descontar anticipo$kw$, $kw$anticipo disponible$kw$, $kw$saldo a cobrar hoy$kw$, $kw$saldo a favor venta$kw$, $kw$cobrar con anticipo$kw$, $kw$lapiz azul anticipo$kw$, $kw$cubierta 100 anticipo$kw$, $kw$ticket anticipo aplicado$kw$]::text[],
  $pre$1) Que el cliente tenga saldo de anticipo disponible (> $0) registrado previamente en *Vender → Anticipos*.
2) Estar cobrando con un método distinto a *Credito* (Efectivo, Nequi, Transferencia, Tarjeta, Mixto, etc.).$pre$,
  $diag$¿Ya seleccionaste al cliente tocando el *lápiz azul* (`✏️`) junto a *Cliente* en la pantalla de cobro? ¿Qué método de pago elegiste?$diag$,
  $pas$1. Arma la venta en *Vender* (`/pos`) y haz clic en el método de pago con el que pagará el excedente (o *Efectivo* si el anticipo cubre todo; **NO elijas *Credito***).
2. En la pantalla de cobro, haz clic en el **lápiz azul celeste** (`✏️`) junto a *Cliente*, busca al cliente y selecciónalo.
3. **Detección automática:** Si el cliente tiene saldo a favor, aparece de inmediato la tarjeta *Anticipo disponible* mostrando:
   • El monto disponible del cliente.
   • El switch *Aplicar anticipo* **ENCENDIDO automáticamente**.
   • El campo *Monto a aplicar:* precargado con el máximo posible (`mínimo entre el anticipo y el total de la venta`) y debajo el *Saldo restante cliente*.
4. *(Opcional)* Puedes editar *Monto a aplicar:* si el cliente solo quiere usar una parte hoy, o apagar el switch *Aplicar anticipo* si prefiere guardarlo para otra compra.
5. Revisa el bloque de totales: verás *Total venta*, *Anticipo aplicado (-$X)* y *Saldo a cobrar hoy*.
   • Si *Saldo a cobrar hoy* es `$0`, sale el aviso *'Venta cubierta 100% con anticipo: presiona Cobrar'* y solo debes pulsar *Cobrar (Enter)*.
   • Si queda un saldo pendiente por pagar hoy, recíbelo normal en *Efectivo*, *Nequi*, *Mixto*, etc., y pulsa *Cobrar (Enter)*.
6. En el ticket (`TicketVenta`) y al reimprimirlo queda impreso el desglose completo: *TOTAL DE LA VENTA*, *ANTICIPO APLICADO* y *SALDO PAGADO HOY*.$pas$,
  $jb$[{"campo":"Cliente (lápiz azul ✏️)","tipo":"buscador","obligatorio":true,"valor_defecto":"Vacío","nota":"Indispensable elegir al cliente para que el sistema detecte su saldo de anticipo."},{"campo":"Switch 'Aplicar anticipo'","tipo":"switch ON/OFF","obligatorio":false,"valor_defecto":"ON automáticamente si tiene saldo","nota":"Desactívalo si el cliente decide conservar su saldo para después."},{"campo":"Monto a aplicar:","tipo":"número (0 hasta min(saldo, total))","obligatorio":false,"valor_defecto":"Máximo aplicable","nota":"Se ajusta solo si excede el saldo o el total de la venta."}]$jb$::jsonb,
  $tr$• *'No me sale el anticipo del cliente en la pantalla de cobro':* Revisa 2 cosas: (1) que sí hayas elegido al cliente en el **lápiz azul** (`✏️`) junto a *Cliente*, y (2) que NO estés en método *Credito* (el anticipo no aplica sobre ventas a *Credito*).
• *Si aplicas descuento, hazlo sin problema:* El máximo aplicable de anticipo se recalcula automáticamente sobre el total con descuento.
• *Cada venta solo puede tener 1 aplicación de anticipo:* El sistema bloquea duplicaciones en BD.$tr$,
  $faq$• *¿Qué pasa si el anticipo del cliente es mayor al total de la venta?* El sistema aplica solo el valor exacto de la venta (`Saldo a cobrar hoy = $0`) y el sobrante queda guardado automáticamente en el saldo a favor del cliente para su próxima compra.$faq$,
  NULL,
  NULL,
  10,
  TRUE,
  NOW()
)
ON CONFLICT (slug) DO UPDATE SET
  sistema = EXCLUDED.sistema,
  modulo = EXCLUDED.modulo,
  ruta_app = EXCLUDED.ruta_app,
  titulo = EXCLUDED.titulo,
  resumen = EXCLUDED.resumen,
  keywords = EXCLUDED.keywords,
  prerrequisitos = EXCLUDED.prerrequisitos,
  preguntas_diagnosticas = EXCLUDED.preguntas_diagnosticas,
  pasos_detallados = EXCLUDED.pasos_detallados,
  campos_formulario = EXCLUDED.campos_formulario,
  trampas_y_errores = EXCLUDED.trampas_y_errores,
  preguntas_frecuentes = EXCLUDED.preguntas_frecuentes,
  captura_guia_url = COALESCE(EXCLUDED.captura_guia_url, public.veronica_conocimiento_sistema.captura_guia_url),
  captura_guia_caption = COALESCE(EXCLUDED.captura_guia_caption, public.veronica_conocimiento_sistema.captura_guia_caption),
  prioridad = EXCLUDED.prioridad,
  activo = TRUE,
  updated_at = NOW();

INSERT INTO public.veronica_conocimiento_sistema (
  slug, sistema, modulo, ruta_app, titulo, resumen, keywords,
  prerrequisitos, preguntas_diagnosticas, pasos_detallados,
  campos_formulario, trampas_y_errores, preguntas_frecuentes,
  captura_guia_url, captura_guia_caption, prioridad, activo, updated_at
) VALUES (
  $s$pos-movimientos-anticipos$s$,
  $sys$SoftCreate POS$sys$,
  $mod$Movimientos de Anticipos (Auditoría)$mod$,
  $rt$/configuracion/movimientosanticipos$rt$,
  $tit$Cómo consultar, filtrar y ver comprobantes en Movimientos de anticipos$tit$,
  $res$Módulo de auditoría en Configuración → Movimientos de anticipos (`/configuracion/movimientosanticipos`): filtros por fecha, tipo (Todos, Anticipo recibido, Aplicado a venta, Devolución) y cliente, mostrando saldo anterior/nuevo, método de pago y botón clicable 'Ver ticket'. Aclara que `/configuracion/anticipos` NO existe.$res$,
  ARRAY[$kw$movimientos de anticipos$kw$, $kw$movimientosanticipos$kw$, $kw$historial anticipos$kw$, $kw$auditoria anticipos$kw$, $kw$configuracion anticipos$kw$, $kw$donde veo anticipos$kw$, $kw$saldo anterior$kw$, $kw$saldo nuevo$kw$, $kw$aplicado a venta$kw$, $kw$ver ticket anticipo$kw$]::text[],
  $pre$Tener permiso al módulo *Movimientos de anticipos* (asignado automáticamente a roles `superadmin` y `admin`; se puede dar a otros en *Configuración → Usuarios*).$pre$,
  $diag$¿Quieres revisar el historial/auditoría de anticipos por fecha o cliente, o necesitas registrar/devolver un anticipo nuevo en el POS?$diag$,
  $pas$1. En el menú lateral izquierdo, haz clic en *Configuración* → tarjeta *Movimientos de anticipos* (`/configuracion/movimientosanticipos`).
2. Usa los filtros superiores para encontrar lo que necesitas:
   • *Rango de fechas:* *Todo*, *Últimos 7 días*, *Últimos 30 días*, *Últimos 12 meses*, *Hoy*, *Por día* o *Limpiar*.
   • *Tipo de movimiento:* botones *Todos*, *Anticipo recibido*, *Aplicado a venta* y *Devolución*.
   • *Buscador por cliente:* escribe el nombre del cliente.
3. Revisa en la tabla: *Fecha y hora*, *Cliente*, *Tipo* (badge verde = Anticipo recibido, morado = Aplicado a venta, rojo = Devolución), *Monto*, *Saldo anterior*, *Saldo nuevo*, *Método de pago*, *Usuario / Cajero*, *Observación* y columna *Venta / Ticket*.
4. Haz clic en el botón verde *Ver ticket* de cualquier fila:
   • Si fue *Aplicado a venta*, abre el ticket completo de la venta (`TicketModal`) con el desglose del anticipo aplicado.
   • Si fue *Anticipo recibido* o *Devolución*, abre el comprobante detallado (`TicketMovimientoModal`) con fecha/hora exacta, saldo anterior, saldo nuevo, observación y botón *Imprimir PDF* (desde PC).$pas$,
  $jb$[{"campo":"Filtros de fecha + Tipo (Todos / Anticipo recibido / Aplicado a venta / Devolución)","tipo":"botones","obligatorio":false,"valor_defecto":"Hoy / Todos","nota":"Filtra la auditoría en tiempo real."},{"campo":"Buscador de cliente","tipo":"texto","obligatorio":false,"valor_defecto":"","nota":"Filtra por nombre de cliente."}]$jb$::jsonb,
  $tr$• ⚠️ *NO existe la pantalla `/configuracion/anticipos`:* Fue eliminada a propósito para no duplicar menús. Para **registrar o devolver** anticipos se entra siempre por *Vender* (`/pos`) → botón *Anticipos*; en *Configuración* únicamente existe *Movimientos de anticipos* (`/configuracion/movimientosanticipos`) para auditoría y tickets.
• *Imprimir PDF solo desde computador (PC):* En celular/tablet puedes ver el comprobante en pantalla, pero la impresión PDF requiere PC.$tr$,
  $faq$• *¿Cómo veo qué clientes tienen saldo a favor en este momento?* Desde *Vender* (`/pos`) → botón *Anticipos* → pestaña *Devolver anticipo* → clic en *Cliente con saldo:* (muestra solo clientes con saldo disponible > $0) o buscando en *Movimientos de anticipos* el último *Saldo nuevo* de ese cliente.$faq$,
  NULL,
  NULL,
  9,
  TRUE,
  NOW()
)
ON CONFLICT (slug) DO UPDATE SET
  sistema = EXCLUDED.sistema,
  modulo = EXCLUDED.modulo,
  ruta_app = EXCLUDED.ruta_app,
  titulo = EXCLUDED.titulo,
  resumen = EXCLUDED.resumen,
  keywords = EXCLUDED.keywords,
  prerrequisitos = EXCLUDED.prerrequisitos,
  preguntas_diagnosticas = EXCLUDED.preguntas_diagnosticas,
  pasos_detallados = EXCLUDED.pasos_detallados,
  campos_formulario = EXCLUDED.campos_formulario,
  trampas_y_errores = EXCLUDED.trampas_y_errores,
  preguntas_frecuentes = EXCLUDED.preguntas_frecuentes,
  captura_guia_url = COALESCE(EXCLUDED.captura_guia_url, public.veronica_conocimiento_sistema.captura_guia_url),
  captura_guia_caption = COALESCE(EXCLUDED.captura_guia_caption, public.veronica_conocimiento_sistema.captura_guia_caption),
  prioridad = EXCLUDED.prioridad,
  activo = TRUE,
  updated_at = NOW();

INSERT INTO public.veronica_conocimiento_sistema (
  slug, sistema, modulo, ruta_app, titulo, resumen, keywords,
  prerrequisitos, preguntas_diagnosticas, pasos_detallados,
  campos_formulario, trampas_y_errores, preguntas_frecuentes,
  captura_guia_url, captura_guia_caption, prioridad, activo, updated_at
) VALUES (
  $s$pos-comprobantes-movimientos-pdf$s$,
  $sys$SoftCreate POS$sys$,
  $mod$Comprobantes Clicables e Impresión PDF (Caja, Anticipos y Abonos)$mod$,
  $rt$/configuracion/movimientoscaja$rt$,
  $tit$Cómo abrir comprobantes clicables con fecha/hora exacta e imprimir PDF en Movimientos de caja, Movimientos de anticipos y Abonos de Créditos$tit$,
  $res$El visor unificado `TicketMovimientoModal` permite abrir el comprobante detallado con fecha y hora exacta (hora Colombia) e imprimir PDF desde PC para cualquier fila en Movimientos de caja, Movimientos de anticipos y Abonos de Créditos.$res$,
  ARRAY[$kw$comprobante$kw$, $kw$comprobantes$kw$, $kw$comprobante clicable$kw$, $kw$reimprimir comprobante$kw$, $kw$imprimir pdf$kw$, $kw$ticket movimiento$kw$, $kw$ticket entrada$kw$, $kw$ticket salida$kw$, $kw$ticket apertura$kw$, $kw$comprobante abono$kw$, $kw$reimprimir abono$kw$, $kw$comprobante anticipo$kw$, $kw$fecha hora exacta$kw$]::text[],
  $pre$Tener acceso al módulo correspondiente (*Movimientos de Caja*, *Movimientos de anticipos* o *Créditos*). Para generar/imprimir el PDF se requiere estar en **computador (PC)**.$pre$,
  $diag$¿De qué módulo necesitas ver o reimprimir el comprobante: *Movimientos de Caja* (venta, entrada, salida, apertura, anticipo), *Movimientos de anticipos* o *Abonos de Créditos*?$diag$,
  $pas$1. *En Movimientos de Caja* (*Configuración → Movimientos de Caja*):
   • TODAS las filas tienen ahora el ícono de recibo (`mdi:receipt-text-outline`) en la columna *Ticket*.
   • Si es *Venta*: abre el ticket completo de venta (`TicketModal`).
   • Si es *Ingreso*, *Salida*, *Apertura*, *Anticipo* o *Devolución anticipo*: abre el comprobante (`TicketMovimientoModal`) con **fecha y hora exacta** (`DD-MM-YYYY HH:mm:ss`), cajero/usuario, sucursal, caja, método de pago, monto y descripción/motivo.
2. *En Movimientos de anticipos* (*Configuración → Movimientos de anticipos*):
   • Haz clic en el botón *Ver ticket* de cualquier fila: abre el ticket de venta si fue *Aplicado a venta*, o el comprobante de anticipo/devolución con fecha/hora exacta, *Saldo anterior* y *Saldo nuevo*.
3. *En Abonos de Créditos* (*Configuración → Créditos*):
   • Haz clic en el ícono de recibo (*Ver ventas a crédito*) de la fila del cliente → cambia a la pestaña *Abonos*.
   • Haz clic directamente sobre cualquier fila de abono (tiene ícono de recibo, tooltip *'Ver comprobante de abono'*): abre el comprobante con **fecha y hora exacta**, cliente, método de pago, monto abonado, datos vigentes del crédito (*Crédito máx. aprobado* y *Saldo actual*) y observación.
4. *Imprimir / descargar PDF:* En cualquiera de los 3 comprobantes, haz clic en el botón negro *Imprimir PDF* abajo (disponible desde computador PC).$pas$,
  $jb$[]$jb$::jsonb,
  $tr$• *Aviso en celular o tablet:* Al tocar *Imprimir PDF* en pantallas <= 1024px o dispositivos móviles sale el aviso *'La generación e impresión de PDF solo está disponible desde un computador (PC)'*. La vista previa del comprobante sí funciona en celular.
• *Fecha y hora exacta:* Todos los comprobantes formatean la fecha y hora exacta en zona horaria Colombia (`DD-MM-YYYY HH:mm:ss`).$tr$,
  $faq$• *¿Ahora puedo reimprimir un ticket de una entrada o salida de caja vieja?* Sí, entra a *Configuración → Movimientos de Caja*, filtra la fecha, haz clic en el ícono de recibo de la fila y pulsa *Imprimir PDF* desde tu PC.$faq$,
  NULL,
  NULL,
  9,
  TRUE,
  NOW()
)
ON CONFLICT (slug) DO UPDATE SET
  sistema = EXCLUDED.sistema,
  modulo = EXCLUDED.modulo,
  ruta_app = EXCLUDED.ruta_app,
  titulo = EXCLUDED.titulo,
  resumen = EXCLUDED.resumen,
  keywords = EXCLUDED.keywords,
  prerrequisitos = EXCLUDED.prerrequisitos,
  preguntas_diagnosticas = EXCLUDED.preguntas_diagnosticas,
  pasos_detallados = EXCLUDED.pasos_detallados,
  campos_formulario = EXCLUDED.campos_formulario,
  trampas_y_errores = EXCLUDED.trampas_y_errores,
  preguntas_frecuentes = EXCLUDED.preguntas_frecuentes,
  captura_guia_url = COALESCE(EXCLUDED.captura_guia_url, public.veronica_conocimiento_sistema.captura_guia_url),
  captura_guia_caption = COALESCE(EXCLUDED.captura_guia_caption, public.veronica_conocimiento_sistema.captura_guia_caption),
  prioridad = EXCLUDED.prioridad,
  activo = TRUE,
  updated_at = NOW();

INSERT INTO public.veronica_conocimiento_sistema (
  slug, sistema, modulo, ruta_app, titulo, resumen, keywords,
  prerrequisitos, preguntas_diagnosticas, pasos_detallados,
  campos_formulario, trampas_y_errores, preguntas_frecuentes,
  captura_guia_url, captura_guia_caption, prioridad, activo, updated_at
) VALUES (
  $s$pos-cuadre-dashboard-cierre-movimientos$s$,
  $sys$SoftCreate POS$sys$,
  $mod$Cuadre Exacto: Dashboard vs Cierre de Caja vs Movimientos de Caja$mod$,
  $rt$/pos$rt$,
  $tit$Cómo cuadran exactamente el Dashboard, el Cierre de Caja y Movimientos de Caja (con anticipos y entradas/salidas multimétodo)$tit$,
  $res$Reglas exactas de cuadre financiero en SoftCreate POS: por qué Ventas Totales del Cierre coincide con Tot. ventas del Dashboard al incluir Anticipos aplicados en ventas hoy, cómo se separa Dinero en caja (Efectivo) de Movimientos no-venta en otros métodos, y qué aparece en Movimientos de Caja.$res$,
  ARRAY[$kw$cuadre$kw$, $kw$cuadrar$kw$, $kw$cuadre exacto$kw$, $kw$dashboard vs cierre$kw$, $kw$no cuadra cierre$kw$, $kw$movimientos no venta otros metodos$kw$, $kw$anticipos aplicados en ventas hoy$kw$, $kw$efectivo en caja$kw$, $kw$ventas totales cierre$kw$, $kw$diferencia dashboard cierre$kw$]::text[],
  $pre$Comparar el mismo rango de fechas/turno entre *Dashboard*, *Cerrar caja* y *Movimientos de Caja*.$pre$,
  $diag$¿Estás comparando *Ventas Totales* del cierre contra *Tot. ventas* del Dashboard, o revisando el *Efectivo en caja* vs movimientos por Nequi/Transferencia?$diag$,
  $pas$CÓMO FUNCIONA EL CUADRE EXACTO EN LOS 3 MÓDULOS:
1. *Tarjeta 'Dinero en caja (Efectivo)' en Cierre de Caja:*
   • Suma: *Base de caja* + *Ventas (Efectivo)* (neto sin vueltos) + *Entradas (Efectivo)* + *Anticipos recibidos (Efectivo)*.
   • Resta: *Salidas / Gastos (Efectivo)* + *Devoluciones de anticipos (Efectivo)*.
   • Resultado = *Efectivo en caja* (exactamente los billetes/monedas físicos que deben estar en tu gaveta).
2. *Tarjeta 'Ventas Totales' en Cierre de Caja vs 'Tot. ventas' en Dashboard:*
   • Suma el valor real de cada método cobrado en ventas del turno (neto de vueltos en Efectivo) **MÁS** la línea *Anticipos aplicados en ventas hoy*.
   • Así, si una clienta dejó un anticipo ayer y hoy compró aplicando ese anticipo, el valor completo de la venta de hoy cuadra 100% entre *Ventas Totales* del cierre y *Tot. ventas* del Dashboard, sin inflar el efectivo físico de hoy ni duplicar el dinero.
3. *Sección 'Movimientos no-venta en otros métodos' en Cierre de Caja:*
   • Agrupa en tarjetas aparte cada método digital (ej. *Nequi*, *Transferencia*, *Daviplata*) mostrando *Entradas*, *Anticipos recibidos*, *Salidas / Gastos*, *Devoluciones de anticipos*, detalle línea por línea y *Neto* del método — separado del efectivo físico.
4. *Movimientos de Caja (`/configuracion/movimientoscaja`) y tabla en vivo del Dashboard:*
   • Muestran todos los movimientos reales del período con sus 6 etiquetas: *Venta*, *Ingreso*, *Salida*, *Apertura*, *Anticipo* y *Devolución anticipo*, todos clicables para ver comprobante.$pas$,
  $jb$[]$jb$::jsonb,
  $tr$• *Confundir un anticipo recibido hoy con una venta de hoy:* Recibir un anticipo NO es una venta todavía; entra como *Anticipo recibido* en caja (Efectivo o tarjeta de otros métodos). Se cuenta en *Ventas Totales* y *Dashboard* el día en que se confirma la venta y se aplica el anticipo.
• *Comparar un turno abierto de varios días contra Dashboard en filtro 'Hoy':* Asegúrate de poner en Dashboard y Movimientos de Caja el mismo rango de fechas que muestra el encabezado del cierre (`Corte de caja desde ... Hasta ...`).$tr$,
  $faq$• *¿Dónde veo cuánto entró en Nequi por anticipos o ingresos que no fueron ventas?* En *Vender → Cerrar caja*, baja hasta la sección *Movimientos no-venta en otros métodos*: verás la tarjeta de *Nequi* con el detalle exacto y su *Neto*.$faq$,
  NULL,
  NULL,
  9,
  TRUE,
  NOW()
)
ON CONFLICT (slug) DO UPDATE SET
  sistema = EXCLUDED.sistema,
  modulo = EXCLUDED.modulo,
  ruta_app = EXCLUDED.ruta_app,
  titulo = EXCLUDED.titulo,
  resumen = EXCLUDED.resumen,
  keywords = EXCLUDED.keywords,
  prerrequisitos = EXCLUDED.prerrequisitos,
  preguntas_diagnosticas = EXCLUDED.preguntas_diagnosticas,
  pasos_detallados = EXCLUDED.pasos_detallados,
  campos_formulario = EXCLUDED.campos_formulario,
  trampas_y_errores = EXCLUDED.trampas_y_errores,
  preguntas_frecuentes = EXCLUDED.preguntas_frecuentes,
  captura_guia_url = COALESCE(EXCLUDED.captura_guia_url, public.veronica_conocimiento_sistema.captura_guia_url),
  captura_guia_caption = COALESCE(EXCLUDED.captura_guia_caption, public.veronica_conocimiento_sistema.captura_guia_caption),
  prioridad = EXCLUDED.prioridad,
  activo = TRUE,
  updated_at = NOW();

INSERT INTO public.veronica_conocimiento_sistema (
  slug, sistema, modulo, ruta_app, titulo, resumen, keywords,
  prerrequisitos, preguntas_diagnosticas, pasos_detallados,
  campos_formulario, trampas_y_errores, preguntas_frecuentes,
  captura_guia_url, captura_guia_caption, prioridad, activo, updated_at
) VALUES (
  $s$pos-cierre-conteo-caja$s$,
  $sys$SoftCreate POS$sys$,
  $mod$POS - Cierre y Conteo de Caja$mod$,
  $rt$/pos$rt$,
  $tit$Cómo hacer el cierre de caja, conteo de efectivo físico y reporte PDF al correo$tit$,
  $res$Flujo completo de cierre de turno: revisar Dinero en caja y Ventas Totales, presionar 'Cerrar caja', digitar efectivo físico contado, ver diferencia verde/roja, pulsar 'Cerrar turno' (envía PDF al correo y cierra sesión automáticamente).$res$,
  ARRAY[$kw$cerrar caja$kw$, $kw$cierre de caja$kw$, $kw$conteo$kw$, $kw$cuadrar caja$kw$, $kw$descuadre$kw$, $kw$diferencia$kw$, $kw$cerrar turno$kw$, $kw$reporte cierre$kw$, $kw$correo cierre$kw$, $kw$me saco del sistema$kw$]::text[],
  $pre$Tener una caja abierta en *Vender* (`/pos`) y haber registrado todas las ventas, entradas y salidas del turno.$pre$,
  $diag$¿Ya estás en la pantalla de resumen de *Cierre de caja* o ya pasaste a la pantalla de digitar cuánto efectivo contaste?$diag$,
  $pas$1. En *Vender* (`/pos`), haz clic en *Cerrar caja* (ícono de candado en la barra inferior en PC; o en el menú flotante `^` en celular).
2. Se abre el resumen con el rango de fechas del turno, los indicadores superiores (*Ventas Totales* y *Efectivo en caja*) y las tarjetas:
   • *Dinero en caja (Efectivo):* muestra *Base de caja*, *Ventas (Efectivo)*, *Entradas (Efectivo)* (con detalle), *Anticipos recibidos (Efectivo)* (si hubo), *Salidas / Gastos (Efectivo)* (en rojo con detalle), *Devoluciones de anticipos (Efectivo)* (si hubo) y el total de efectivo físico esperado.
   • *Ventas Totales:* desglose de ventas por cada método de pago más *Anticipos aplicados en ventas hoy* (si hubo) para cuadrar exactamente con *Tot. ventas* del Dashboard.
   • *Movimientos no-venta en otros métodos* (si hubo entradas, salidas, anticipos o devoluciones en Nequi, Transferencia u otro método digital): tarjeta por método con su detalle y *Neto*.
3. Haz clic en el botón *Cerrar caja* (abajo) para pasar al conteo físico.
4. En la pantalla de conteo:
   • Verás arriba el *Efectivo esperado en caja*.
   • Cuenta tus billetes y monedas físicas y escribe el valor total en *¿Cuánto efectivo hay en la caja física?* (obligatorio).
   • Mira la *Diferencia:* en tiempo real:
     - En *verde (`$ 0`)*: la caja cuadró perfecta.
     - En *rojo (diferencia != 0)*: indica sobrante o faltante y avisa que el reporte se enviará al administrador.
5. Haz clic en *Cerrar turno*.
6. El sistema cierra el turno, envía automáticamente el **reporte PDF ejecutivo de cierre** al correo registrado en la empresa, muestra *'🎉 Caja cerrada correctamente 🎉'* y **cierra tu sesión automáticamente** enviándote al inicio de sesión.$pas$,
  $jb$[{"campo":"¿Cuánto efectivo hay en la caja física?","tipo":"número","obligatorio":true,"valor_defecto":"","nota":"Obligatorio ('Campo requerido'). Compara contra el Efectivo esperado."},{"campo":"Cerrar turno","tipo":"botón principal","obligatorio":true,"valor_defecto":"N/A","nota":"Finaliza el turno, envía correo PDF y cierra sesión automáticamente."}]$jb$::jsonb,
  $tr$• *'Cerré la caja y el sistema me sacó al login':* Es 100% NORMAL y a propósito — al dar clic en *Cerrar turno*, el sistema cierra la sesión automáticamente por seguridad de turno.
• *No llegó el reporte PDF al correo:* Verifica que el correo de tu empresa esté bien configurado y revisa la carpeta de Spam/Correo no deseado.
• *Me salió diferencia roja antes de cerrar:* Puedes dar clic en *Volver* (arriba a la izquierda), volver al POS, registrar cualquier gasto/ingreso que olvidaste anotar, y volver a *Cerrar caja*.$tr$,
  $faq$• *¿Puedo ver cuánto llevo vendido sin cerrar todavía la caja?* Sí, entra a *Cerrar caja*, mira los totales y luego haz clic en *Volver* arriba a la izquierda sin darle a *Cerrar turno*.$faq$,
  NULL,
  NULL,
  8,
  TRUE,
  NOW()
)
ON CONFLICT (slug) DO UPDATE SET
  sistema = EXCLUDED.sistema,
  modulo = EXCLUDED.modulo,
  ruta_app = EXCLUDED.ruta_app,
  titulo = EXCLUDED.titulo,
  resumen = EXCLUDED.resumen,
  keywords = EXCLUDED.keywords,
  prerrequisitos = EXCLUDED.prerrequisitos,
  preguntas_diagnosticas = EXCLUDED.preguntas_diagnosticas,
  pasos_detallados = EXCLUDED.pasos_detallados,
  campos_formulario = EXCLUDED.campos_formulario,
  trampas_y_errores = EXCLUDED.trampas_y_errores,
  preguntas_frecuentes = EXCLUDED.preguntas_frecuentes,
  captura_guia_url = COALESCE(EXCLUDED.captura_guia_url, public.veronica_conocimiento_sistema.captura_guia_url),
  captura_guia_caption = COALESCE(EXCLUDED.captura_guia_caption, public.veronica_conocimiento_sistema.captura_guia_caption),
  prioridad = EXCLUDED.prioridad,
  activo = TRUE,
  updated_at = NOW();

INSERT INTO public.veronica_conocimiento_sistema (
  slug, sistema, modulo, ruta_app, titulo, resumen, keywords,
  prerrequisitos, preguntas_diagnosticas, pasos_detallados,
  campos_formulario, trampas_y_errores, preguntas_frecuentes,
  captura_guia_url, captura_guia_caption, prioridad, activo, updated_at
) VALUES (
  $s$pos-productos$s$,
  $sys$SoftCreate POS$sys$,
  $mod$Productos$mod$,
  $rt$/configuracion/productos$rt$,
  $tit$Cómo crear, editar, buscar y eliminar Productos y activar Controlar stock$tit$,
  $res$Formulario y buscador inteligente de Productos en `/configuracion/productos`: buscador por nombre, código de barras (usando cantidad_codigo) y código interno/creado; creación/edición con precios, Unidad vs Pesado, Categoría, switch Controlar stock y tablas alineadas.$res$,
  ARRAY[$kw$producto$kw$, $kw$productos$kw$, $kw$crear producto$kw$, $kw$nuevo producto$kw$, $kw$editar producto$kw$, $kw$buscar producto$kw$, $kw$buscador productos$kw$, $kw$codigo de barras$kw$, $kw$codigo interno$kw$, $kw$codigo creado$kw$, $kw$cantidad_codigo$kw$, $kw$generar codigo$kw$, $kw$controlar stock$kw$, $kw$maneja inventario$kw$, $kw$stock inicial$kw$, $kw$stock minimo$kw$, $kw$pesado$kw$, $kw$granel$kw$, $kw$unidad$kw$, $kw$multiprecios$kw$, $kw$venta_manual$kw$, $kw$no deja editar stock$kw$]::text[],
  $pre$Tener creadas las categorías (opcional, por defecto existe *General*) y al menos una sucursal/almacén si vas a controlar stock.$pre$,
  $diag$¿Vas a buscar un producto por nombre/código, crear uno nuevo o modificar uno existente? ¿Quieres llevar control de inventario (stock) para ese producto?$diag$,
  $pas$BUSCAR PRODUCTOS EN CONFIGURACIÓN → PRODUCTOS (`/configuracion/productos`):
• En la barra superior (*Buscar por nombre, código de barras o código interno...*), puedes escribir o escanear cualquiera de los 3 datos:
  - *Código de barras:* si escribes o escaneas solo números con longitud igual o mayor a *Cantidad de codigo* (`cantidad_codigo`, configurado en *Configuración → Empresa → Básico*), prioriza coincidencia exacta/parcial en *Código de barras* y luego código interno y nombre.
  - *Código interno / creado:* si escribes dígitos cortos o un código alfanumérico con números (ej. `PROD-01`), prioriza *Código interno*, luego código de barras y nombre.
  - *Nombre:* si escribes texto, prioriza coincidencias por nombre (empieza por / contiene) y luego códigos.
• Combina los resultados locales y del servidor sin duplicados y muestra la tabla alineada.

CREAR UN PRODUCTO:
1. Ve a *Configuración* → tarjeta *Productos* (`/configuracion/productos`).
2. Haz clic en el botón *Nuevo* (`+`) arriba a la derecha.
3. Llena la columna izquierda:
   • *Nombre* (OBLIGATORIO): se guarda automáticamente en MAYÚSCULAS.
   • *Precio venta* (opcional, si queda vacío se guarda `0`; admite decimales).
   • *Precio compra* (opcional, si queda vacío se guarda `0`; importante para calcular *Ganancias* en el Dashboard).
   • *Codigo de barras* (solo números): escanea el código o presiona el botón *Generar* (si lo dejas vacío, el sistema genera uno de 8 dígitos al guardar).
   • *Codigo interno* (texto/números): ya viene autogenerado o puedes pulsar *Generar* o escribir el tuyo.
4. Llena la columna derecha:
   • *Se vende por:* marca *Unidad* (por defecto) o *Pesado (decimales)* (guarda como `Peso (Kg)`).
   • *Categoria:* elige la categoría en la lista desplegable.
   • *Controlar stock:* switch ON/OFF:
     - Si lo dejas **APAGADO**, podrás venderlo sin descontar ni validar existencias.
     - Si lo **ENCIENDES (ON)**, aparece el panel de inventario: elige *Sucursal:*, *Almacen:*, escribe un número en *Stock* (ej. `10` o `0`), escribe un número en *Stock minimo* (ej. `3`, para alertas) y opcional *Ubicación*.
5. Haz clic en el botón verde *Guardar*.

MODIFICAR STOCK DE UN PRODUCTO YA CREADO:
• Una vez creado el stock en un almacén, los campos *Stock*, *Stock minimo* y *Ubicación* quedan bloqueados en Productos con el aviso *'Para modificar el stock existente, dirígete al módulo de Inventario.'* Para sumar o restar existencias debes ir al menú izquierdo → *Inventario* (`/inventario`).
• Si el producto tiene varias bodegas/almacenes, al elegir un almacén donde aún NO tenía stock sí se habilitan los campos para registrarlo por primera vez en ese almacén.$pas$,
  $jb$[{"campo":"Nombre","tipo":"texto","obligatorio":true,"valor_defecto":"","nota":"Se guarda en MAYÚSCULAS."},{"campo":"Precio venta","tipo":"número (step 0.01)","obligatorio":false,"valor_defecto":"0","nota":"Precio al público."},{"campo":"Precio compra","tipo":"número (step 0.01)","obligatorio":false,"valor_defecto":"0","nota":"Costo para cálculo de ganancias e inversión."},{"campo":"Codigo de barras + botón Generar","tipo":"número","obligatorio":false,"valor_defecto":"Autogenerado si queda vacío","nota":"Solo acepta números (no letras)."},{"campo":"Codigo interno + botón Generar","tipo":"texto","obligatorio":false,"valor_defecto":"Autogenerado","nota":"Acepta texto y números."},{"campo":"Se vende por: Unidad / Pesado (decimales)","tipo":"checkbox exclusivo","obligatorio":true,"valor_defecto":"Unidad","nota":"Pesado (decimales) se guarda como 'Peso (Kg)'."},{"campo":"Categoria","tipo":"SelectList","obligatorio":true,"valor_defecto":"Primera categoría (General)","nota":"Las categorías se crean en Configuración → Categorías."},{"campo":"Controlar stock:","tipo":"switch","obligatorio":false,"valor_defecto":"Conserva estado anterior","nota":"Si está ON, DEBES escribir números en Stock y Stock minimo."},{"campo":"Sucursal / Almacen / Stock / Stock minimo / Ubicación","tipo":"selects + números + texto","obligatorio":false,"valor_defecto":"Primera sucursal y almacén","nota":"Solo visibles si Controlar stock = ON. Bloqueados si ya existe stock en ese almacén."}]$jb$::jsonb,
  $tr$• ⚠️ *Dejar 'Stock' o 'Stock minimo' vacíos con 'Controlar stock' encendido:* Puede dar error al guardar! Escribe siempre un número (aunque sea `0`).
• *'No me deja cambiar el stock en Productos':* Es normal; el stock inicial se crea en Productos, pero las entradas/salidas posteriores SIEMPRE se registran en *Inventario* (`/inventario`).
• *Apagar 'Controlar stock' al editar:* Muestra alerta de confirmación porque **elimina el registro de stock** del almacén seleccionado.
• *No existe 'Maneja multiprecios' en el formulario:* Aunque algunos manuales viejos lo mencionen, en la pantalla actual no hay switch de multiprecios.
• *Producto `VENTA_MANUAL` protegido:* Es obligatorio del sistema y no se puede editar ni eliminar.
• *'Codigo de barras' solo acepta números:* Si tu código tiene letras, escríbelo en *Codigo interno*.
• *El switch 'Controlar stock' recuerda su último estado:* Al crear otro producto nuevo, revisa si quedó encendido o apagado de la vez anterior.$tr$,
  $faq$• *¿Por qué en el Dashboard me dice 'Puede no ser exacto: X producto(s) no manejan inventario'?* Porque tienes productos con *Controlar stock* apagado y esos no suman al *Total Invertido*.
• *¿Cómo vendo un producto por gramos o kilos?* En *Se vende por:* marca *Pesado (decimales)* y al vender en el POS escribe cantidades decimales como `0.5` o `1.25`.$faq$,
  NULL,
  NULL,
  8,
  TRUE,
  NOW()
)
ON CONFLICT (slug) DO UPDATE SET
  sistema = EXCLUDED.sistema,
  modulo = EXCLUDED.modulo,
  ruta_app = EXCLUDED.ruta_app,
  titulo = EXCLUDED.titulo,
  resumen = EXCLUDED.resumen,
  keywords = EXCLUDED.keywords,
  prerrequisitos = EXCLUDED.prerrequisitos,
  preguntas_diagnosticas = EXCLUDED.preguntas_diagnosticas,
  pasos_detallados = EXCLUDED.pasos_detallados,
  campos_formulario = EXCLUDED.campos_formulario,
  trampas_y_errores = EXCLUDED.trampas_y_errores,
  preguntas_frecuentes = EXCLUDED.preguntas_frecuentes,
  captura_guia_url = COALESCE(EXCLUDED.captura_guia_url, public.veronica_conocimiento_sistema.captura_guia_url),
  captura_guia_caption = COALESCE(EXCLUDED.captura_guia_caption, public.veronica_conocimiento_sistema.captura_guia_caption),
  prioridad = EXCLUDED.prioridad,
  activo = TRUE,
  updated_at = NOW();

INSERT INTO public.veronica_conocimiento_sistema (
  slug, sistema, modulo, ruta_app, titulo, resumen, keywords,
  prerrequisitos, preguntas_diagnosticas, pasos_detallados,
  campos_formulario, trampas_y_errores, preguntas_frecuentes,
  captura_guia_url, captura_guia_caption, prioridad, activo, updated_at
) VALUES (
  $s$pos-inventario-kardex$s$,
  $sys$SoftCreate POS$sys$,
  $mod$Inventario (Movimientos de Stock / Kardex)$mod$,
  $rt$/inventario$rt$,
  $tit$Cómo ver el historial de inventario y registrar Entradas (Ingreso) o Salidas de stock$tit$,
  $res$Acceso directo desde el menú izquierdo 'Inventario' (`/inventario`). Permite consultar el kardex de un producto específico y registrar ingresos o salidas manuales en un almacén.$res$,
  ARRAY[$kw$inventario$kw$, $kw$inventarios$kw$, $kw$kardex$kw$, $kw$stock$kw$, $kw$agregar stock$kw$, $kw$sumar stock$kw$, $kw$restar stock$kw$, $kw$entrada inventario$kw$, $kw$salida inventario$kw$, $kw$ingreso stock$kw$, $kw$merma$kw$, $kw$ajuste inventario$kw$, $kw$no veo movimientos$kw$]::text[],
  $pre$El producto DEBE tener activado *Controlar stock* y una fila de stock creada para ese almacén en *Configuración → Productos* (si nunca le activaste *Controlar stock*, el ajuste desde Inventario fallará).$pre$,
  $diag$¿Ese producto ya tiene activado *Controlar stock* en *Configuración → Productos*? ¿Quieres sumar stock (*Ingreso*), restar (*Salida*) o consultar el historial?$diag$,
  $pas$CONSULTAR EL HISTORIAL (KARDEX) DE UN PRODUCTO:
1. En el menú lateral izquierdo, haz clic en *Inventario* (ícono de caja `/inventario`).
2. En el buscador superior *...buscar*, escribe el nombre del producto y **haz clic sobre él en la lista desplegable**.
3. La tabla mostrará todos los movimientos de ese producto: *Fecha*, *Sucursal*, *Almacen*, *Nomb. Producto*, *Detalle*, *Origen*, *Tipo* (`ingreso` o `salida`) y *Cantidad*. *(Es un registro de solo lectura: no tiene botones de editar ni borrar).*

REGISTRAR UNA ENTRADA (INGRESO) O SALIDA DE STOCK:
1. En *Inventario* (`/inventario`), haz clic en el botón *Nuevo* (`+`) arriba a la derecha.
2. Arriba del modal, elige el tipo en el selector:
   • *Ingreso* (verde — el título cambia a *Registrar entrada*): para sumar unidades que compraste o entraron.
   • *Salida* (rojo — el título cambia a *Registrar salida*): para restar mermas, daños o retiros.
3. En el buscador *...buscar*, escribe y **haz clic en el producto** de la lista. Verifica que abajo muestre el *Producto* y su *Stock actual*.
4. Selecciona la *Sucursal* y el *Almacen*.
5. Escribe la *Cantidad...* (obligatorio) y opcionalmente el *Detalle (Puede ir en blanco).* (si queda vacío se guarda como *'Registro de inventario manual'*).
6. Haz clic en el botón verde *Guardar* (se habilita únicamente cuando ya seleccionaste un producto).$pas$,
  $jb$[{"campo":"Ingreso / Salida","tipo":"radio toggle","obligatorio":true,"valor_defecto":"Ingreso (verde)","nota":"Ingreso suma stock; Salida resta stock."},{"campo":"Buscador '...buscar' de producto","tipo":"BuscadorList","obligatorio":true,"valor_defecto":"Ninguno","nota":"Debes hacer clic en el producto de la lista para habilitar Guardar."},{"campo":"Sucursal / Almacen","tipo":"SelectList","obligatorio":true,"valor_defecto":"Primero disponible","nota":"El almacén depende de la sucursal elegida."},{"campo":"Cantidad...","tipo":"número","obligatorio":true,"valor_defecto":"","nota":"Obligatorio ('Campo requerido')."},{"campo":"Detalle (Puede ir en blanco).","tipo":"texto","obligatorio":false,"valor_defecto":"Registro de inventario manual","nota":"Motivo de la entrada o salida."}]$jb$::jsonb,
  $tr$• *'Entré a Inventario y la tabla aparece vacía':* La tabla SOLO muestra movimientos cuando buscas y seleccionas un producto específico en el buscador *...buscar*.
• *'El botón Guardar está bloqueado / gris':* Todavía no has hecho clic en un producto dentro de la lista desplegable *...buscar*.
• *'Stock actual aparece con guion `-` y da error al guardar':* Ese producto NO tiene *Controlar stock* activado en ese almacén. Ve primero a *Configuración → Productos*, edita el producto, activa *Controlar stock*, elige esa sucursal/almacén, guarda con stock inicial (ej. `0`), y luego ya podrás moverlo desde *Inventario*.
• *No se pueden editar ni eliminar movimientos de inventario:* Si te equivocaste en una cantidad, haz un movimiento contrario (*Salida* si sumaste de más, o *Ingreso* si restaste de más) con detalle explicativo.$tr$,
  $faq$• *¿Las ventas del POS descuentan el inventario solas?* Sí, automáticamente al agregar/confirmar la venta si el producto tiene *Controlar stock* activo.$faq$,
  NULL,
  NULL,
  8,
  TRUE,
  NOW()
)
ON CONFLICT (slug) DO UPDATE SET
  sistema = EXCLUDED.sistema,
  modulo = EXCLUDED.modulo,
  ruta_app = EXCLUDED.ruta_app,
  titulo = EXCLUDED.titulo,
  resumen = EXCLUDED.resumen,
  keywords = EXCLUDED.keywords,
  prerrequisitos = EXCLUDED.prerrequisitos,
  preguntas_diagnosticas = EXCLUDED.preguntas_diagnosticas,
  pasos_detallados = EXCLUDED.pasos_detallados,
  campos_formulario = EXCLUDED.campos_formulario,
  trampas_y_errores = EXCLUDED.trampas_y_errores,
  preguntas_frecuentes = EXCLUDED.preguntas_frecuentes,
  captura_guia_url = COALESCE(EXCLUDED.captura_guia_url, public.veronica_conocimiento_sistema.captura_guia_url),
  captura_guia_caption = COALESCE(EXCLUDED.captura_guia_caption, public.veronica_conocimiento_sistema.captura_guia_caption),
  prioridad = EXCLUDED.prioridad,
  activo = TRUE,
  updated_at = NOW();

INSERT INTO public.veronica_conocimiento_sistema (
  slug, sistema, modulo, ruta_app, titulo, resumen, keywords,
  prerrequisitos, preguntas_diagnosticas, pasos_detallados,
  campos_formulario, trampas_y_errores, preguntas_frecuentes,
  captura_guia_url, captura_guia_caption, prioridad, activo, updated_at
) VALUES (
  $s$pos-categorias$s$,
  $sys$SoftCreate POS$sys$,
  $mod$Categorías$mod$,
  $rt$/configuracion/categorias$rt$,
  $tit$Cómo crear, editar y eliminar Categorías de productos$tit$,
  $res$Gestión de categorías en `/configuracion/categorias` con nombre obligatorio, imagen opcional y color con CirclePicker. La categoría 'General' está protegida.$res$,
  ARRAY[$kw$categoria$kw$, $kw$categorias$kw$, $kw$crear categoria$kw$, $kw$nueva categoria$kw$, $kw$color categoria$kw$, $kw$imagen categoria$kw$, $kw$general$kw$, $kw$clasificar productos$kw$]::text[],
  $pre$Permiso al módulo *Categorías*.$pre$,
  $diag$¿Quieres crear una categoría nueva o cambiarle el nombre/color a una existente?$diag$,
  $pas$1. Ve a *Configuración* → tarjeta *Categorías* (`/configuracion/categorias`).
2. Haz clic en *Nuevo* (`+`) arriba a la derecha.
3. *(Opcional)* Haz clic en *+imagen(opcional)* para subir una foto/ícono de la categoría.
4. En el campo *categoría*, escribe el nombre (OBLIGATORIO).
5. En *Color*, elige un círculo de color en la paleta (se muestra en el catálogo rápido del POS).
6. Haz clic en el botón verde *Guardar*.
• Para editar o borrar usa el *lápiz verde* o el *basurero rojo* en la tabla (confirmando *Si, eliminar*).$pas$,
  $jb$[{"campo":"+imagen(opcional)","tipo":"archivo imagen","obligatorio":false,"valor_defecto":"Sin imagen ('-')","nota":"Opcional."},{"campo":"categoría","tipo":"texto","obligatorio":true,"valor_defecto":"","nota":"Obligatorio ('Campo requerido')."},{"campo":"Color","tipo":"selector de color (CirclePicker)","obligatorio":false,"valor_defecto":"#F44336","nota":"Color visual en la tabla y en el catálogo POS."}]$jb$::jsonb,
  $tr$• *No se puede editar ni eliminar la categoría 'General':* Es obligatoria del sistema y muestra advertencia si intentas modificarla.$tr$,
  $faq$• *¿Dónde aparecen los colores de las categorías?* En la columna izquierda *Categorías* del catálogo rápido en *Vender* (`/pos`).$faq$,
  NULL,
  NULL,
  6,
  TRUE,
  NOW()
)
ON CONFLICT (slug) DO UPDATE SET
  sistema = EXCLUDED.sistema,
  modulo = EXCLUDED.modulo,
  ruta_app = EXCLUDED.ruta_app,
  titulo = EXCLUDED.titulo,
  resumen = EXCLUDED.resumen,
  keywords = EXCLUDED.keywords,
  prerrequisitos = EXCLUDED.prerrequisitos,
  preguntas_diagnosticas = EXCLUDED.preguntas_diagnosticas,
  pasos_detallados = EXCLUDED.pasos_detallados,
  campos_formulario = EXCLUDED.campos_formulario,
  trampas_y_errores = EXCLUDED.trampas_y_errores,
  preguntas_frecuentes = EXCLUDED.preguntas_frecuentes,
  captura_guia_url = COALESCE(EXCLUDED.captura_guia_url, public.veronica_conocimiento_sistema.captura_guia_url),
  captura_guia_caption = COALESCE(EXCLUDED.captura_guia_caption, public.veronica_conocimiento_sistema.captura_guia_caption),
  prioridad = EXCLUDED.prioridad,
  activo = TRUE,
  updated_at = NOW();

INSERT INTO public.veronica_conocimiento_sistema (
  slug, sistema, modulo, ruta_app, titulo, resumen, keywords,
  prerrequisitos, preguntas_diagnosticas, pasos_detallados,
  campos_formulario, trampas_y_errores, preguntas_frecuentes,
  captura_guia_url, captura_guia_caption, prioridad, activo, updated_at
) VALUES (
  $s$pos-almacenes$s$,
  $sys$SoftCreate POS$sys$,
  $mod$Almacenes$mod$,
  $rt$/configuracion/almacenes$rt$,
  $tit$Cómo crear, editar y eliminar Almacenes (bodegas) por sucursal$tit$,
  $res$Pantalla `/configuracion/almacenes` ('Almacenes por sucursal'): tarjetas por cada sucursal con botón 'Agregar almacen' y edición/eliminación de almacenes no predeterminados.$res$,
  ARRAY[$kw$almacen$kw$, $kw$almacenes$kw$, $kw$bodega$kw$, $kw$bodegas$kw$, $kw$deposito$kw$, $kw$agregar almacen$kw$, $kw$crear almacen$kw$, $kw$editar almacen$kw$, $kw$eliminar almacen$kw$]::text[],
  $pre$Tener al menos una sucursal creada.$pre$,
  $diag$¿Quieres agregar un almacén/bodega nuevo dentro de una sucursal existente?$diag$,
  $pas$1. Ve a *Configuración* → tarjeta *Almacenes* (`/configuracion/almacenes`).
2. Verás una tarjeta por cada *Sucursal* (aquí NO hay botón 'Nuevo' arriba ni buscador).
3. Dentro de la tarjeta de la sucursal donde quieres la bodega, haz clic abajo en el botón punteado *Agregar almacen*.
4. En la ventana *Registrar nuevo almacen*, escribe el nombre en *Almacen* (OBLIGATORIO) y haz clic en el botón verde *Guardar*.
• Para editar o borrar un almacén, usa los íconos de lápiz y basurero en la esquina inferior derecha de cada almacén.$pas$,
  $jb$[{"campo":"Almacen","tipo":"texto","obligatorio":true,"valor_defecto":"","nota":"Nombre de la bodega/almacén."}]$jb$::jsonb,
  $tr$• *No aparece el ícono de eliminar en el almacén principal:* Los almacenes y sucursales por defecto están protegidos contra borrado.
• *Advertencia al eliminar sucursal o almacén:* El sistema advierte que se eliminan ventas relacionadas; ten cuidado.
• *Para crear una Sucursal nueva:* No se hace aquí sino en *Configuración → Sucursales y Cajas*.$tr$,
  $faq$• *¿Por qué crear más de 1 almacén?* Para separar stock (ej. Vitrina vs Bodega) y poder vender desde el almacén alterno cuando se acaba en el principal. Recuerda que los almacenes extra (más de 1) suman 4% en el Índice de Consumo de suscripción.$faq$,
  NULL,
  NULL,
  6,
  TRUE,
  NOW()
)
ON CONFLICT (slug) DO UPDATE SET
  sistema = EXCLUDED.sistema,
  modulo = EXCLUDED.modulo,
  ruta_app = EXCLUDED.ruta_app,
  titulo = EXCLUDED.titulo,
  resumen = EXCLUDED.resumen,
  keywords = EXCLUDED.keywords,
  prerrequisitos = EXCLUDED.prerrequisitos,
  preguntas_diagnosticas = EXCLUDED.preguntas_diagnosticas,
  pasos_detallados = EXCLUDED.pasos_detallados,
  campos_formulario = EXCLUDED.campos_formulario,
  trampas_y_errores = EXCLUDED.trampas_y_errores,
  preguntas_frecuentes = EXCLUDED.preguntas_frecuentes,
  captura_guia_url = COALESCE(EXCLUDED.captura_guia_url, public.veronica_conocimiento_sistema.captura_guia_url),
  captura_guia_caption = COALESCE(EXCLUDED.captura_guia_caption, public.veronica_conocimiento_sistema.captura_guia_caption),
  prioridad = EXCLUDED.prioridad,
  activo = TRUE,
  updated_at = NOW();

INSERT INTO public.veronica_conocimiento_sistema (
  slug, sistema, modulo, ruta_app, titulo, resumen, keywords,
  prerrequisitos, preguntas_diagnosticas, pasos_detallados,
  campos_formulario, trampas_y_errores, preguntas_frecuentes,
  captura_guia_url, captura_guia_caption, prioridad, activo, updated_at
) VALUES (
  $s$pos-sucursales-cajas$s$,
  $sys$SoftCreate POS$sys$,
  $mod$Sucursales y Cajas$mod$,
  $rt$/configuracion/sucursales-cajas$rt$,
  $tit$Cómo crear, editar y eliminar Sucursales y Cajas$tit$,
  $res$Gestión en `/configuracion/sucursales-cajas` ('Cajas por Sucursal'): botones punteados 'Agregar sucursal' y 'Agregar caja', con asignación automática al usuario creador.$res$,
  ARRAY[$kw$sucursal$kw$, $kw$sucursales$kw$, $kw$caja$kw$, $kw$cajas$kw$, $kw$agregar sucursal$kw$, $kw$crear sucursal$kw$, $kw$agregar caja$kw$, $kw$crear caja$kw$, $kw$punto de atencion$kw$, $kw$nueva sede$kw$]::text[],
  $pre$Permiso al módulo *Sucursales y Cajas*.$pre$,
  $diag$¿Quieres crear una sucursal nueva o agregar una caja adicional dentro de una sucursal que ya existe?$diag$,
  $pas$CREAR UNA SUCURSAL:
1. Ve a *Configuración* → *Sucursales y Cajas* (`/configuracion/sucursales-cajas`).
2. Haz clic arriba en el botón punteado *Agregar sucursal*.
3. Llena *Sucursal* (nombre, obligatorio) y *Dirección* (obligatorio) → clic en el botón verde *Guardar*. El sistema crea automáticamente su caja inicial y te la asigna.

AGREGAR UNA CAJA EN UNA SUCURSAL:
1. Dentro de la tarjeta de la sucursal correspondiente, haz clic abajo en el botón punteado *Agregar caja*.
2. Escribe el nombre en *Descripcion* (obligatorio, ej. 'Caja 2') → clic en *Guardar*.$pas$,
  $jb$[{"campo":"Sucursal (modal sucursal)","tipo":"texto","obligatorio":true,"valor_defecto":"","nota":"Nombre de la sede/sucursal."},{"campo":"Dirección (modal sucursal)","tipo":"texto","obligatorio":true,"valor_defecto":"","nota":"Dirección fiscal/física."},{"campo":"Descripcion (modal caja)","tipo":"texto","obligatorio":true,"valor_defecto":"","nota":"Nombre identificador de la caja."}]$jb$::jsonb,
  $tr$• *Sucursal y caja por defecto no se pueden borrar:* No muestran el ícono de basurero.
• *Eliminar una sucursal o caja borra ventas relacionadas:* Confirmar solo si estás 100% seguro.
• *Para que un empleado vea la nueva caja:* Recuerda asignársela al crear el usuario en *Configuración → Usuarios*.$tr$,
  $faq$• *¿Tener más sucursales o cajas afecta mi suscripción?* La base incluye 1 sucursal y 1 caja; adicionales ponderan en el Índice de Consumo (10% sucursales extra, 7% cajas extra).$faq$,
  NULL,
  NULL,
  6,
  TRUE,
  NOW()
)
ON CONFLICT (slug) DO UPDATE SET
  sistema = EXCLUDED.sistema,
  modulo = EXCLUDED.modulo,
  ruta_app = EXCLUDED.ruta_app,
  titulo = EXCLUDED.titulo,
  resumen = EXCLUDED.resumen,
  keywords = EXCLUDED.keywords,
  prerrequisitos = EXCLUDED.prerrequisitos,
  preguntas_diagnosticas = EXCLUDED.preguntas_diagnosticas,
  pasos_detallados = EXCLUDED.pasos_detallados,
  campos_formulario = EXCLUDED.campos_formulario,
  trampas_y_errores = EXCLUDED.trampas_y_errores,
  preguntas_frecuentes = EXCLUDED.preguntas_frecuentes,
  captura_guia_url = COALESCE(EXCLUDED.captura_guia_url, public.veronica_conocimiento_sistema.captura_guia_url),
  captura_guia_caption = COALESCE(EXCLUDED.captura_guia_caption, public.veronica_conocimiento_sistema.captura_guia_caption),
  prioridad = EXCLUDED.prioridad,
  activo = TRUE,
  updated_at = NOW();

INSERT INTO public.veronica_conocimiento_sistema (
  slug, sistema, modulo, ruta_app, titulo, resumen, keywords,
  prerrequisitos, preguntas_diagnosticas, pasos_detallados,
  campos_formulario, trampas_y_errores, preguntas_frecuentes,
  captura_guia_url, captura_guia_caption, prioridad, activo, updated_at
) VALUES (
  $s$pos-metodos-pago$s$,
  $sys$SoftCreate POS$sys$,
  $mod$Métodos de Pago$mod$,
  $rt$/configuracion/metodospago$rt$,
  $tit$Cómo crear, editar y eliminar Métodos de Pago (Nequi, Daviplata, Tarjeta, etc.)$tit$,
  $res$Gestión de métodos de pago en `/configuracion/metodospago`. Los métodos por defecto (Efectivo, Mixto, Credito) están protegidos contra edición y eliminación.$res$,
  ARRAY[$kw$metodo de pago$kw$, $kw$metodos de pago$kw$, $kw$crear metodo pago$kw$, $kw$agregar nequi$kw$, $kw$agregar daviplata$kw$, $kw$agregar tarjeta$kw$, $kw$transferencia$kw$, $kw$formas de pago$kw$]::text[],
  $pre$Permiso al módulo *Métodos de Pago*.$pre$,
  $diag$¿Qué método de pago quieres agregar para que aparezca en el POS (por ejemplo Nequi, Daviplata, Datáfono/Tarjeta o Bancolombia)?$diag$,
  $pas$1. Ve a *Configuración* → *Métodos de Pago* (`/configuracion/metodospago`).
2. Haz clic en *Nuevo* (`+`) arriba a la derecha.
3. *(Opcional)* Haz clic en *+imagen(opcional)* para subir el logo del método (ej. logo de Nequi).
4. En *Metodo de pago*, escribe el nombre (OBLIGATORIO, ej. `Nequi`, `Daviplata`, `Tarjeta`).
5. Haz clic en el botón verde *Guardar*. Quedará disponible de inmediato en el panel derecho del POS.$pas$,
  $jb$[{"campo":"+imagen(opcional)","tipo":"archivo imagen","obligatorio":false,"valor_defecto":"'-'","nota":"Ícono que se verá en el botón del POS."},{"campo":"Metodo de pago","tipo":"texto","obligatorio":true,"valor_defecto":"","nota":"Obligatorio ('Campo requerido')."}]$jb$::jsonb,
  $tr$• *No se pueden editar ni eliminar métodos default:* *Efectivo*, *Mixto* y *Credito* son obligatorios del sistema y lanzan error si intentas editarlos o borrarlos.
• *Importante con 'Credito':* El botón amarillo *¿Fiado? Presiona* del POS solo se activa con el método llamado exactamente *Credito* (sin tilde).$tr$,
  $faq$• *¿Si creo 'Nequi' me sirve en Pago Mixto?* Sí, todos los métodos que crees aparecen automáticamente también dentro de *Mixto* (el único excluido de Mixto es *Credito*).$faq$,
  NULL,
  NULL,
  6,
  TRUE,
  NOW()
)
ON CONFLICT (slug) DO UPDATE SET
  sistema = EXCLUDED.sistema,
  modulo = EXCLUDED.modulo,
  ruta_app = EXCLUDED.ruta_app,
  titulo = EXCLUDED.titulo,
  resumen = EXCLUDED.resumen,
  keywords = EXCLUDED.keywords,
  prerrequisitos = EXCLUDED.prerrequisitos,
  preguntas_diagnosticas = EXCLUDED.preguntas_diagnosticas,
  pasos_detallados = EXCLUDED.pasos_detallados,
  campos_formulario = EXCLUDED.campos_formulario,
  trampas_y_errores = EXCLUDED.trampas_y_errores,
  preguntas_frecuentes = EXCLUDED.preguntas_frecuentes,
  captura_guia_url = COALESCE(EXCLUDED.captura_guia_url, public.veronica_conocimiento_sistema.captura_guia_url),
  captura_guia_caption = COALESCE(EXCLUDED.captura_guia_caption, public.veronica_conocimiento_sistema.captura_guia_caption),
  prioridad = EXCLUDED.prioridad,
  activo = TRUE,
  updated_at = NOW();

INSERT INTO public.veronica_conocimiento_sistema (
  slug, sistema, modulo, ruta_app, titulo, resumen, keywords,
  prerrequisitos, preguntas_diagnosticas, pasos_detallados,
  campos_formulario, trampas_y_errores, preguntas_frecuentes,
  captura_guia_url, captura_guia_caption, prioridad, activo, updated_at
) VALUES (
  $s$pos-usuarios-permisos$s$,
  $sys$SoftCreate POS$sys$,
  $mod$Usuarios y Permisos$mod$,
  $rt$/configuracion/usuarios$rt$,
  $tit$Cómo crear empleados/cajeros, asignar caja y configurar permisos por módulo$tit$,
  $res$Gestión de personal en `/configuracion/usuarios`: creación de credenciales (correo y contraseña), asignación de sucursal y caja, selección de rol, checklist granular de permisos (incluyendo Cobrar venta, Ver ganancias, Ver invertido) y estado en línea en tiempo real.$res$,
  ARRAY[$kw$usuario$kw$, $kw$usuarios$kw$, $kw$crear usuario$kw$, $kw$crear empleado$kw$, $kw$crear cajero$kw$, $kw$permisos$kw$, $kw$roles$kw$, $kw$sin permiso$kw$, $kw$acceso restringido$kw$, $kw$ver ganancias$kw$, $kw$ver invertido$kw$, $kw$cobrar venta$kw$, $kw$cambiar clave$kw$, $kw$en linea$kw$]::text[],
  $pre$Tener la sucursal y la caja ya creadas. Permiso al módulo *Usuarios*.$pre$,
  $diag$¿Quieres crear un empleado nuevo, darle/quitarle permisos a uno existente, o le está saliendo *Acceso Restringido* / *No tienes permiso*?$diag$,
  $pas$CREAR UN USUARIO / EMPLEADO:
1. Ve a *Configuración* → *Usuarios* (`/configuracion/usuarios`).
2. Haz clic en *Nuevo* (`+`) arriba a la derecha.
3. En la sección izquierda (*Registrar Usuario*), llena todos los campos (todos obligatorios):
   • *Correo* (con este entrará en *Login → Empleado*).
   • *Contraseña* (mínimo 6 caracteres).
   • *Nombres*, *C.C* (solo números) y *Telefono* (solo números).
   • En *Asignación de caja*: elige *Sucursal:* y luego *Caja:*.
4. En la sección derecha (*Permisos*):
   • En *Tipo:* elige el rol (ej. `admin` o `cajero`); eso marca automáticamente los permisos predeterminados.
   • Revisa y marca/desmarca cada casilla de módulos y permisos operativos (ej. *Cobrar venta*, *Ver ganancias*, *Ver invertido*). Debe haber **al menos 1 casilla marcada**.
5. Haz clic en el botón verde *Guardar*.

EDITAR PERMISOS O DATOS DE UN USUARIO:
1. Clic en el *lápiz verde* (`✏️`) del usuario en la tabla.
2. Ajusta *Nombres*, *C.C*, *Telefono* o las casillas de *Permisos* y presiona *Guardar*.$pas$,
  $jb$[{"campo":"Correo","tipo":"email","obligatorio":true,"valor_defecto":"","nota":"Deshabilitado en modo Editar."},{"campo":"Contraseña","tipo":"password","obligatorio":true,"valor_defecto":"","nota":"Solo obligatorio al crear; deshabilitado en modo Editar."},{"campo":"Nombres / C.C / Telefono","tipo":"texto / número / número","obligatorio":true,"valor_defecto":"","nota":"Todos obligatorios."},{"campo":"Sucursal: / Caja:","tipo":"SelectList","obligatorio":true,"valor_defecto":"Primero disponible","nota":"Se guardan al crear el usuario."},{"campo":"Tipo: (Rol) + checklist de Permisos","tipo":"SelectList + checkboxes","obligatorio":true,"valor_defecto":"Según permisos_default del rol","nota":"Mínimo 1 permiso seleccionado o lanza error 'No hay módulos seleccionados'."}]$jb$::jsonb,
  $tr$• ⚠️ *Qué NO se puede cambiar al Editar un usuario:* En modo *Editar*, el sistema actualiza *Nombres*, *C.C*, *Telefono* y las casillas de *Permisos*, pero **NO cambia correo, contraseña, rol, sucursal ni caja** en la base de datos. Si necesitas cambiarle contraseña, correo o caja asignada, puedes eliminar y crear de nuevo el usuario o pedir ayuda a Johan Calderón (3116025328).
• *Al empleado le sale 'No tienes permiso para hacer esta acción...' al cobrar o ver ganancias:* Edita ese usuario y márcale las casillas exactas *Cobrar venta*, *Ver ganancias* o *Ver invertido*.
• *Error 'No hay módulos seleccionados':* Marca al menos un permiso en la columna derecha *Permisos* antes de pulsar *Guardar*.$tr$,
  $faq$• *¿Cómo sé qué empleados están conectados ahora mismo?* En la tabla de *Usuarios*, la columna *Usuario* muestra un punto verde pulsante y el texto *En línea* o *Sin sesión activa* en tiempo real.
• *¿Cómo entra el empleado al sistema?* En `/login` hace clic en la tarjeta *Empleado* e ingresa el *Correo* y *Contraseña* que le creaste.$faq$,
  NULL,
  NULL,
  8,
  TRUE,
  NOW()
)
ON CONFLICT (slug) DO UPDATE SET
  sistema = EXCLUDED.sistema,
  modulo = EXCLUDED.modulo,
  ruta_app = EXCLUDED.ruta_app,
  titulo = EXCLUDED.titulo,
  resumen = EXCLUDED.resumen,
  keywords = EXCLUDED.keywords,
  prerrequisitos = EXCLUDED.prerrequisitos,
  preguntas_diagnosticas = EXCLUDED.preguntas_diagnosticas,
  pasos_detallados = EXCLUDED.pasos_detallados,
  campos_formulario = EXCLUDED.campos_formulario,
  trampas_y_errores = EXCLUDED.trampas_y_errores,
  preguntas_frecuentes = EXCLUDED.preguntas_frecuentes,
  captura_guia_url = COALESCE(EXCLUDED.captura_guia_url, public.veronica_conocimiento_sistema.captura_guia_url),
  captura_guia_caption = COALESCE(EXCLUDED.captura_guia_caption, public.veronica_conocimiento_sistema.captura_guia_caption),
  prioridad = EXCLUDED.prioridad,
  activo = TRUE,
  updated_at = NOW();

INSERT INTO public.veronica_conocimiento_sistema (
  slug, sistema, modulo, ruta_app, titulo, resumen, keywords,
  prerrequisitos, preguntas_diagnosticas, pasos_detallados,
  campos_formulario, trampas_y_errores, preguntas_frecuentes,
  captura_guia_url, captura_guia_caption, prioridad, activo, updated_at
) VALUES (
  $s$pos-empresa-moneda$s$,
  $sys$SoftCreate POS$sys$,
  $mod$Empresa y Moneda$mod$,
  $rt$/configuracion/empresa$rt$,
  $tit$Cómo editar los datos de la empresa, logo, impuesto, cantidad de dígitos de código de barras y moneda$tit$,
  $res$Configuración de la empresa en `/configuracion/empresa` con dos pestañas en el panel derecho: 'Básico' (nombre, logo, dirección, impuesto, teléfono, cantidad_codigo para escáner) y 'Moneda' (buscador de país con guardado inmediato).$res$,
  ARRAY[$kw$empresa$kw$, $kw$datos empresa$kw$, $kw$logo$kw$, $kw$cambiar logo$kw$, $kw$impuesto$kw$, $kw$iva$kw$, $kw$moneda$kw$, $kw$pais$kw$, $kw$cantidad de codigo$kw$, $kw$escaner$kw$, $kw$telefono empresa$kw$, $kw$basico$kw$]::text[],
  $pre$Permiso al módulo *Empresa*.$pre$,
  $diag$¿Quieres cambiar datos básicos/logo de tu empresa, el mínimo de dígitos del lector de códigos de barras, o la moneda/país?$diag$,
  $pas$PESTAÑA 'BÁSICO' (`/configuracion/empresa/empresabasicos`):
1. Ve a *Configuración* → tarjeta *Empresa* (abre directamente en *Básico*).
2. *Cambiar Logo:* haz clic en el botón circular de lápiz sobre la imagen arriba para subir tu logo (se refleja en unos segundos).
3. Edita los campos:
   • *Nombre* (obligatorio), *Dirección* (obligatorio), *Impuesto* (ej. `IVA`, obligatorio), *Valor impuesto* (ej. `19` o `0`, obligatorio).
   • *Telefono de la empresa:* (opcional, solo números — aparece en tickets y para contacto WhatsApp).
   • *Cantidad de codigo:* (opcional, solo números — define desde cuántos dígitos el buscador del POS reconoce automáticamente un escaneo de código de barras, ej. `8`).
4. Haz clic en *Guardar cambios*.

PESTAÑA 'MONEDA' (`/configuracion/empresa/monedaconfig`):
1. En el panel derecho de *Empresa*, haz clic en *Moneda*.
2. Escribe tu país en *buscar país...* (ej. `Colombia`) y **haz clic sobre el país en la lista** — se guarda automáticamente al instante (no hay botón de Guardar aparte).$pas$,
  $jb$[{"campo":"Logo (lápiz sobre avatar)","tipo":"archivo imagen","obligatorio":false,"valor_defecto":"Logo actual","nota":"Se sube a Storage y aparece en tickets."},{"campo":"Nombre / Dirección / Impuesto / Valor impuesto","tipo":"texto / texto / texto / número","obligatorio":true,"valor_defecto":"Datos actuales","nota":"Los 4 son obligatorios."},{"campo":"Telefono de la empresa:","tipo":"número","obligatorio":false,"valor_defecto":"","nota":"Se imprime en el ticket y QR de WhatsApp."},{"campo":"Cantidad de codigo:","tipo":"número","obligatorio":false,"valor_defecto":"","nota":"Longitud mínima de dígitos para auto-agregar al escanear código de barras en POS."},{"campo":"buscar país... (en Moneda)","tipo":"buscador","obligatorio":false,"valor_defecto":"Moneda actual","nota":"Al hacer clic en el país se guarda de inmediato."}]$jb$::jsonb,
  $tr$• *El escáner de barras no agrega el producto solo:* Revisa el campo *Cantidad de codigo:* en *Empresa → Básico* (por ejemplo, pon `8` si tus códigos tienen 8 o más dígitos; si queda vacío nunca activa el modo escáner).
• *Correo de empresa no se edita aquí:* El correo donde llegan reportes de cierre y facturas viene del registro de la empresa; si necesitas cambiarlo contáctate con Johan Calderón (3116025328).$tr$,
  $faq$• *¿Dónde cambio el NIT y el mensaje de agradecimiento del ticket?* En *Configuración → Ticket* (`/configuracion/ticket`).$faq$,
  NULL,
  NULL,
  7,
  TRUE,
  NOW()
)
ON CONFLICT (slug) DO UPDATE SET
  sistema = EXCLUDED.sistema,
  modulo = EXCLUDED.modulo,
  ruta_app = EXCLUDED.ruta_app,
  titulo = EXCLUDED.titulo,
  resumen = EXCLUDED.resumen,
  keywords = EXCLUDED.keywords,
  prerrequisitos = EXCLUDED.prerrequisitos,
  preguntas_diagnosticas = EXCLUDED.preguntas_diagnosticas,
  pasos_detallados = EXCLUDED.pasos_detallados,
  campos_formulario = EXCLUDED.campos_formulario,
  trampas_y_errores = EXCLUDED.trampas_y_errores,
  preguntas_frecuentes = EXCLUDED.preguntas_frecuentes,
  captura_guia_url = COALESCE(EXCLUDED.captura_guia_url, public.veronica_conocimiento_sistema.captura_guia_url),
  captura_guia_caption = COALESCE(EXCLUDED.captura_guia_caption, public.veronica_conocimiento_sistema.captura_guia_caption),
  prioridad = EXCLUDED.prioridad,
  activo = TRUE,
  updated_at = NOW();

INSERT INTO public.veronica_conocimiento_sistema (
  slug, sistema, modulo, ruta_app, titulo, resumen, keywords,
  prerrequisitos, preguntas_diagnosticas, pasos_detallados,
  campos_formulario, trampas_y_errores, preguntas_frecuentes,
  captura_guia_url, captura_guia_caption, prioridad, activo, updated_at
) VALUES (
  $s$pos-impresoras-ticket-serializacion$s$,
  $sys$SoftCreate POS$sys$,
  $mod$Impresoras, Ticket y Serialización de Comprobantes$mod$,
  $rt$/configuracion/impresoras$rt$,
  $tit$Cómo configurar Impresoras térmicas, Cajón Monedero (QZ Tray), Ticket y Serialización de comprobantes$tit$,
  $res$Configuración de impresión térmica (puerto localhost:5076), advertencia crítica sobre el switch 'Imprimir directo', cajón monedero con QZ Tray, personalización de los 5 campos del Ticket y configuración de Series/Correlativos (requiere caja abierta).$res$,
  ARRAY[$kw$impresora$kw$, $kw$impresoras$kw$, $kw$imprimir$kw$, $kw$no imprime$kw$, $kw$imprimir directo$kw$, $kw$termica$kw$, $kw$5076$kw$, $kw$qz tray$kw$, $kw$cajon$kw$, $kw$cajon monedero$kw$, $kw$ticket$kw$, $kw$pie de pagina$kw$, $kw$nit$kw$, $kw$ruc$kw$, $kw$serializacion$kw$, $kw$comprobante$kw$, $kw$serie$kw$, $kw$correlativo$kw$, $kw$caja cerrada$kw$]::text[],
  $pre$Para *Serialización* (`/configuracion/serealizacion`): DEBES tener la caja abierta en *Vender* (`/pos`). Para *Impresoras* y *Cajón*: estar en el PC donde está conectada la térmica.$pre$,
  $diag$¿Tu problema es que no sale el ticket al cobrar, quieres configurar el texto/NIT del ticket, abrir el cajón monedero, o cambiar la serie/número de factura (Serialización)?$diag$,
  $pas$A) IMPRESORAS (`/configuracion/impresoras`):
1. Ve a *Configuración* → *Impresoras*.
2. ⚠️ **REGLA CLAVE PARA QUE IMPRIMA EL TICKET AL COBRAR:** Mantén el switch *Imprimir directo* **APAGADO (OFF)** — así el sistema muestra el mensaje *'Se mostrará un cuadro de diálogo al momento de imprimir'* y abre el PDF del ticket en 80mm al confirmar la venta.
3. Si quieres instalar el servidor local (`localhost:5076`) para pruebas de impresora: si no está instalado aparece el botón *Descargar* (descarga el ejecutable de Google Drive), lo instalas y actualizas la página. Ya detectado, puedes elegir impresora y usar *Probar* + *Guardar*.
4. *Cajón monedero ('Abrir caja registradora'):* Funciona con **QZ Tray** instalado y corriendo en Windows junto a una impresora térmica cuyo nombre contenga `POS`, `Thermal`, `Termic`, `Receipt` o `80`.

B) CONFIGURACIÓN DE TICKET (`/configuracion/ticket`):
1. Ve a *Configuración* → *Ticket*.
2. Puedes cambiar el logo (lápiz sobre imagen) y llenar los **5 campos obligatorios** directamente sobre la vista previa del recibo:
   • Nombre de la empresa
   • NIT / RUC (*Ingrese el RUC*)
   • Dirección fiscal
   • Nombre de la moneda (ej. `PESOS`)
   • Pie de página / Agradecimiento (ej. `¡Gracias por su compra!`)
3. Haz clic en el botón *Guardar* arriba del ticket.

C) SERIALIZACIÓN DE COMPROBANTES (`/configuracion/serealizacion`):
1. Asegúrate de tener una **caja abierta** en *Vender* (`/pos`) (si está cerrada saldrá la ventana *Caja cerrada* con botón *De acuerdo*).
2. Ve a *Configuración* → *Serialización*.
3. En la tabla ves *Comprobante*, *Serie*, *Correlativo* y la casilla *Por default* (puedes marcar la casilla *Por default* de cualquiera para volverlo el comprobante predeterminado de tu sucursal).
4. Para cambiar numeración, haz clic en el *lápiz* de la fila → edita *Cantidad de numeros* (mínimo 1), *Correlativo* (mínimo 0) y *Serie* (se convierte a MAYÚSCULAS) mirando la vista previa arriba → clic en *Guardar*.$pas$,
  $jb$[{"campo":"Imprimir directo (Impresoras)","tipo":"switch","obligatorio":false,"valor_defecto":"OFF recomendado","nota":"IMPORTANTE: dejar en OFF para que abra el PDF/impresión en cada venta."},{"campo":"Nombre, NIT/RUC, Dirección, Moneda, Pie de página (Ticket)","tipo":"5 campos texto","obligatorio":true,"valor_defecto":"Datos actuales","nota":"Los 5 son obligatorios para guardar el Ticket."},{"campo":"Cantidad de numeros / Correlativo / Serie (Serialización)","tipo":"número / número / texto","obligatorio":true,"valor_defecto":"Actuales","nota":"Requiere caja abierta para entrar a la pantalla."}]$jb$::jsonb,
  $tr$• ⚠️ *TRAMPA CRÍTICA — 'Al cobrar ya no imprime ningún ticket':* Revisa *Configuración → Impresoras*! Si alguien encendió el switch *Imprimir directo* (ON), actualmente el POS no dispara la ventana emergente de impresión al cobrar. Apaga *Imprimir directo* (déjalo en OFF) y volverá a imprimir el ticket.
• *'Me sale Caja cerrada al entrar a Serialización':* Primero entra a *Vender* (`/pos`), apertura tu caja, y luego ya puedes entrar a *Serialización*.
• *'No se pudo abrir la caja registradora':* Verifica que **QZ Tray** esté abierto en la barra de tareas de Windows y que la impresora térmica esté conectada y encendida.
• *No se pueden crear comprobantes nuevos desde Serialización:* Esa pantalla solo edita serie/correlativo/default de los comprobantes ya existentes.$tr$,
  $faq$• *¿Puedo reimprimir un ticket viejo desde el celular?* No, la generación de PDF desde *Movimientos de Caja* o *Historial de Créditos* está restringida únicamente a computador (PC).$faq$,
  NULL,
  NULL,
  8,
  TRUE,
  NOW()
)
ON CONFLICT (slug) DO UPDATE SET
  sistema = EXCLUDED.sistema,
  modulo = EXCLUDED.modulo,
  ruta_app = EXCLUDED.ruta_app,
  titulo = EXCLUDED.titulo,
  resumen = EXCLUDED.resumen,
  keywords = EXCLUDED.keywords,
  prerrequisitos = EXCLUDED.prerrequisitos,
  preguntas_diagnosticas = EXCLUDED.preguntas_diagnosticas,
  pasos_detallados = EXCLUDED.pasos_detallados,
  campos_formulario = EXCLUDED.campos_formulario,
  trampas_y_errores = EXCLUDED.trampas_y_errores,
  preguntas_frecuentes = EXCLUDED.preguntas_frecuentes,
  captura_guia_url = COALESCE(EXCLUDED.captura_guia_url, public.veronica_conocimiento_sistema.captura_guia_url),
  captura_guia_caption = COALESCE(EXCLUDED.captura_guia_caption, public.veronica_conocimiento_sistema.captura_guia_caption),
  prioridad = EXCLUDED.prioridad,
  activo = TRUE,
  updated_at = NOW();

INSERT INTO public.veronica_conocimiento_sistema (
  slug, sistema, modulo, ruta_app, titulo, resumen, keywords,
  prerrequisitos, preguntas_diagnosticas, pasos_detallados,
  campos_formulario, trampas_y_errores, preguntas_frecuentes,
  captura_guia_url, captura_guia_caption, prioridad, activo, updated_at
) VALUES (
  $s$pos-dashboard-movimientos-perfil$s$,
  $sys$SoftCreate POS$sys$,
  $mod$Dashboard, Movimientos de Caja, Mi Perfil y Comisionista$mod$,
  $rt$/dashboard$rt$,
  $tit$Cómo usar el Dashboard, desbloquear Ganancias/Invertido, ver Movimientos de Caja, reimprimir tickets y editar Mi Perfil$tit$,
  $res$Guía de Dashboard (`/dashboard`), Movimientos de Caja por fecha (`/configuracion/movimientoscaja`), Mi Perfil (`/miperfil`) y campo Comisionista exclusivo para The Gloss Club.$res$,
  ARRAY[$kw$dashboard$kw$, $kw$ganancias$kw$, $kw$invertido$kw$, $kw$candado$kw$, $kw$borroso$kw$, $kw$difuminado$kw$, $kw$top 5$kw$, $kw$top 10$kw$, $kw$movimientos de caja$kw$, $kw$reimprimir ticket$kw$, $kw$ver venta$kw$, $kw$mi perfil$kw$, $kw$foto perfil$kw$, $kw$comisionista$kw$, $kw$gloss club$kw$, $kw$filtrar fechas$kw$]::text[],
  $pre$Para desbloquear *Ganancias* o *Tot. Invertido* en el Dashboard se requieren los permisos operativos *Ver ganancias* y *Ver invertido*.$pre$,
  $diag$¿Quieres consultar ventas/ganancias en el Dashboard, reimprimir un ticket en Movimientos de Caja, o actualizar tus datos en Mi Perfil?$diag$,
  $pas$A) DASHBOARD (`/dashboard`):
1. En el menú izquierdo, haz clic en *Dashboard*.
2. Por defecto carga los datos de *Hoy*. Arriba puedes elegir entre 7 filtros: *Todo*, *Últimos 7 días*, *Últimos 30 días*, *Últimos 12 meses*, *Hoy*, *Por día* (muestra calendario de 1 día) o *Limpiar* (ojo: al limpiar deja de cargar hasta elegir otro filtro).
3. Tarjetas superiores: *Cant. Ventas*, *Tot. ventas*, *Ganancias* y *Tot. Invertido*:
   • *Ganancias* y *Tot. Invertido* aparecen **difuminadas con candado** por privacidad. Haz clic en el botón con candado *Ver ganancias* o *Ver dinero invertido* para revelarlas (requiere permiso del usuario).
4. Debajo ves el gráfico de *Total ventas*, *Top 5* por cantidad vendida, tabla en vivo *Movimientos caja* y *Top 10 PMV* (por monto).

B) MOVIMIENTOS DE CAJA Y COMPROBANTES CLICABLES (`/configuracion/movimientoscaja`):
1. Ve a *Configuración* → *Movimientos de Caja* (o botón *Flujo de Caja* desde Inicio).
2. Filtra por fecha (por defecto muestra *Hoy*) y revisa los movimientos (`Venta`, `Ingreso`, `Salida`, `Apertura`, `Anticipo`, `Devolución anticipo`).
3. TODAS las filas tienen ícono de *recibo* (`mdi:receipt-text-outline`) en la columna *Ticket*: si es *Venta* abre el ticket de venta (`TicketModal`); si es *Ingreso*, *Salida*, *Apertura*, *Anticipo* o *Devolución anticipo* abre el comprobante detallado (`TicketMovimientoModal`) con fecha/hora exacta, cajero, sucursal, caja, método de pago, descripción y botón *Imprimir PDF* (solo desde PC).

C) MI PERFIL (`/miperfil`):
1. Menú izquierdo → *Mi perfil*.
2. Cambia tu foto tocando el ícono de lápiz sobre el avatar, edita *Nombres*, *Número de Identidad* o *Celular* (*Email* es solo lectura) y haz clic en *GUARDAR CAMBIOS*.

D) COMISIONISTA (solo empresa The Gloss Club):
• En la pantalla de cobro aparece un desplegable *Comisionista:* debajo de *Cliente* para asignar qué usuario/especialista realizó el servicio y que quede impreso en el ticket (`COMIS:`).$pas$,
  $jb$[{"campo":"Filtros de fecha (Dashboard y Movimientos de Caja)","tipo":"7 botones + calendario","obligatorio":false,"valor_defecto":"Hoy","nota":"Todo, 7 días, 30 días, 12 meses, Hoy, Por día, Limpiar."},{"campo":"Nombres / Número de Identidad / Celular (Mi Perfil)","tipo":"texto / número / número","obligatorio":true,"valor_defecto":"Datos actuales","nota":"Email está deshabilitado (no editable)."}]$jb$::jsonb,
  $tr$• *'Ganancias' o 'Tot. Invertido' salen borrosas:* No es un error — haz clic sobre el botón con candado (*Ver ganancias* / *Ver dinero invertido*). Si te dice *No tienes permiso*, pide al administrador que te active ese permiso en *Configuración → Usuarios*.
• *'Le di a Limpiar en fechas y ya no muestra nada':* Al presionar *Limpiar* se borra el rango; selecciona *Hoy*, *Últimos 7 días* o *Todo* para volver a cargar.
• *Imprimir PDF desde los comprobantes solo funciona en computador (PC):* En celular o tablet puedes ver la vista previa completa del comprobante, pero al tocar *Imprimir PDF* aparece aviso de que solo está disponible en PC.$tr$,
  $faq$• *¿Cómo sé si una venta tuvo descuento desde Movimientos de Caja?* Mira la columna *Descripción* o abre el ícono de recibo de esa venta: allí aparece el subtotal, el descuento y el total cobrado.$faq$,
  NULL,
  NULL,
  7,
  TRUE,
  NOW()
)
ON CONFLICT (slug) DO UPDATE SET
  sistema = EXCLUDED.sistema,
  modulo = EXCLUDED.modulo,
  ruta_app = EXCLUDED.ruta_app,
  titulo = EXCLUDED.titulo,
  resumen = EXCLUDED.resumen,
  keywords = EXCLUDED.keywords,
  prerrequisitos = EXCLUDED.prerrequisitos,
  preguntas_diagnosticas = EXCLUDED.preguntas_diagnosticas,
  pasos_detallados = EXCLUDED.pasos_detallados,
  campos_formulario = EXCLUDED.campos_formulario,
  trampas_y_errores = EXCLUDED.trampas_y_errores,
  preguntas_frecuentes = EXCLUDED.preguntas_frecuentes,
  captura_guia_url = COALESCE(EXCLUDED.captura_guia_url, public.veronica_conocimiento_sistema.captura_guia_url),
  captura_guia_caption = COALESCE(EXCLUDED.captura_guia_caption, public.veronica_conocimiento_sistema.captura_guia_caption),
  prioridad = EXCLUDED.prioridad,
  activo = TRUE,
  updated_at = NOW();

INSERT INTO public.veronica_conocimiento_sistema (
  slug, sistema, modulo, ruta_app, titulo, resumen, keywords,
  prerrequisitos, preguntas_diagnosticas, pasos_detallados,
  campos_formulario, trampas_y_errores, preguntas_frecuentes,
  captura_guia_url, captura_guia_caption, prioridad, activo, updated_at
) VALUES (
  $s$pos-inicio-sesion-roles$s$,
  $sys$SoftCreate POS$sys$,
  $mod$Inicio de Sesión y Roles$mod$,
  $rt$/login$rt$,
  $tit$Cómo iniciar sesión en SoftCreate POS (Super Administrador, Empleado e Invitado)$tit$,
  $res$Los 3 modos de acceso en `/login`: Super Administrador (contraseña de acceso + Google), Empleado (correo + contraseña creados en Usuarios) e Invitado (cuenta demostrativa comunitaria).$res$,
  ARRAY[$kw$login$kw$, $kw$iniciar sesion$kw$, $kw$entrar$kw$, $kw$clave$kw$, $kw$contrasena$kw$, $kw$superadmin$kw$, $kw$super administrador$kw$, $kw$empleado$kw$, $kw$invitado$kw$, $kw$google$kw$, $kw$no puedo entrar$kw$, $kw$correo y contrasena no validos$kw$]::text[],
  $pre$Tener acceso a `softcreatepos.com`.$pre$,
  $diag$¿Con cuál perfil estás intentando entrar: *Super Administrador* (dueño con Google), *Empleado* (correo y contraseña) o *Invitado*?$diag$,
  $pas$1. Abre `softcreatepos.com/login` (arriba a la derecha tienes el botón sol/luna para cambiar modo claro/oscuro).
2. Elige una de las 3 tarjetas:
   • *Super Administrador* (*Crea y gestiona tu empresa*):
     1) Escribe el código numérico en *Contraseña de acceso* y clic en *Verificar*.
     2) Cuando apruebe, haz clic en el botón *Google* y elige tu cuenta de Google.
   • *Empleado* (*Vende y haz crecer tu negocio*):
     1) Escribe el *Correo* y la *Contraseña* que el administrador te creó en *Configuración → Usuarios*.
     2) Haz clic en *Ingresar*.
   • *Invitado* (*Cuenta comunitaria*):
     1) Haz clic en el botón *Invitado* para entrar directo a la cuenta de prueba sin afectar negocios reales.
• En cualquiera de los modos, si te equivocaste de tarjeta, haz clic en *Volver* (arriba a la izquierda).$pas$,
  $jb$[{"campo":"Contraseña de acceso (Super Administrador)","tipo":"password numérico","obligatorio":true,"valor_defecto":"","nota":"PIN de acceso antes de mostrar el botón Google."},{"campo":"Correo / Contraseña (Empleado)","tipo":"texto / password","obligatorio":true,"valor_defecto":"","nota":"Credenciales creadas en Configuración → Usuarios."}]$jb$::jsonb,
  $tr$• *Error 'Correo y ontraseña no son validos':* Verifica que no haya espacios al final del correo y que estés entrando por *Empleado* (no por Super Admin). Si olvidaste la contraseña del empleado, el administrador debe revisarlo o contactar a Johan Calderón (3116025328).
• *No sabes la 'Contraseña de acceso' de Super Admin:* Es el código de seguridad para dueños; si lo necesitas o eres cliente nuevo, contacta a Johan Calderón (3116025328).$tr$,
  $faq$• *¿Los empleados entran con Google?* No, los empleados entran con *Correo* y *Contraseña* en la tarjeta *Empleado*.$faq$,
  NULL,
  NULL,
  7,
  TRUE,
  NOW()
)
ON CONFLICT (slug) DO UPDATE SET
  sistema = EXCLUDED.sistema,
  modulo = EXCLUDED.modulo,
  ruta_app = EXCLUDED.ruta_app,
  titulo = EXCLUDED.titulo,
  resumen = EXCLUDED.resumen,
  keywords = EXCLUDED.keywords,
  prerrequisitos = EXCLUDED.prerrequisitos,
  preguntas_diagnosticas = EXCLUDED.preguntas_diagnosticas,
  pasos_detallados = EXCLUDED.pasos_detallados,
  campos_formulario = EXCLUDED.campos_formulario,
  trampas_y_errores = EXCLUDED.trampas_y_errores,
  preguntas_frecuentes = EXCLUDED.preguntas_frecuentes,
  captura_guia_url = COALESCE(EXCLUDED.captura_guia_url, public.veronica_conocimiento_sistema.captura_guia_url),
  captura_guia_caption = COALESCE(EXCLUDED.captura_guia_caption, public.veronica_conocimiento_sistema.captura_guia_caption),
  prioridad = EXCLUDED.prioridad,
  activo = TRUE,
  updated_at = NOW();

INSERT INTO public.veronica_conocimiento_sistema (
  slug, sistema, modulo, ruta_app, titulo, resumen, keywords,
  prerrequisitos, preguntas_diagnosticas, pasos_detallados,
  campos_formulario, trampas_y_errores, preguntas_frecuentes,
  captura_guia_url, captura_guia_caption, prioridad, activo, updated_at
) VALUES (
  $s$pos-navegacion-general$s$,
  $sys$SoftCreate POS$sys$,
  $mod$Navegación, Inicio, Tema Oscuro/Claro, Modo Navidad y Conexión$mod$,
  $rt$/$rt$,
  $tit$Cómo moverse por SoftCreate POS, cambiar tema claro/oscuro, desactivar Navidad, cerrar sesión y entender alertas de conexión$tit$,
  $res$Guía básica para principiantes: dónde está cada botón del menú lateral/móvil, pantalla de Inicio, cambio de tema sol/luna, copo de nieve de Navidad, indicador de conexión abajo a la derecha, página Sin Permiso y cerrar sesión.$res$,
  ARRAY[$kw$menu$kw$, $kw$donde esta$kw$, $kw$navegacion$kw$, $kw$inicio$kw$, $kw$home$kw$, $kw$modo oscuro$kw$, $kw$modo claro$kw$, $kw$tema$kw$, $kw$navidad$kw$, $kw$nieve$kw$, $kw$quitar nieve$kw$, $kw$copo de nieve$kw$, $kw$cerrar sesion$kw$, $kw$salir$kw$, $kw$sin conexion$kw$, $kw$conexion lenta$kw$, $kw$sin permiso$kw$, $kw$acceso restringido$kw$]::text[],
  $pre$Haber iniciado sesión en SoftCreate POS.$pre$,
  $diag$¿Estás desde computador o desde celular? ¿Qué opción o módulo estás buscando?$diag$,
  $pas$• *Menú principal:*
  - En **PC**: barra lateral izquierda (puedes expandirla o contraerla con el botón circular de flecha `>` arriba a la derecha de la barra).
  - En **celular**: toca las 3 rayitas (menú hamburguesa) arriba a la izquierda.
  - Enlaces principales: *Inicio* (`/`), *Dashboard* (`/dashboard`), *Vender* (`/pos`), *Inventario* (`/inventario`), y abajo *Configuración* (`/configuracion`) y *Mi perfil* (`/miperfil`).
• *Cambiar modo claro / oscuro:* Toca el botón de *Sol / Luna* en la parte inferior del menú lateral (se guarda automáticamente en tu perfil).
• *Activar o desactivar decoraciones / nieve de Navidad (en diciembre):* Toca el botón con ícono de *copo de nieve* en el menú lateral (o arriba a la derecha en Login).
• *Cerrar sesión:* En la parte inferior del menú lateral haz clic en *Cerrar sesión* → confirma con el botón rojo *Sí, cerrar sesión*.
• *Indicador de conexión (esquina inferior derecha):* Verde (*Conexión estable*), amarillo (*Conexión lenta*), rojo (*Conexión muy mala* o *Sin conexión* + barra roja arriba).$pas$,
  $jb$[]$jb$::jsonb,
  $tr$• *Me salió 'Acceso Restringido' (`/sin-permiso`):* Tu usuario no tiene activado el permiso de ese módulo. Pídele al administrador que entre a *Configuración → Usuarios*, edite tu usuario y marque esa casilla.
• *Me salió 'Página en Construcción':* La URL escrita no existe; haz clic en el botón para volver al *Inicio*.$tr$,
  $faq$• *¿Cómo oculto la nieve o personajes navideños si me distraen?* Presiona el ícono de *copo de nieve* en la barra lateral (solo aparece durante diciembre).
• *¿Dónde están Clientes, Créditos, Productos, Impresoras, Usuarios y Empresa?* Todos están dentro de *Configuración* en el menú lateral izquierdo (excepto *Inventario*, que tiene su propio botón directo en el menú lateral).$faq$,
  NULL,
  NULL,
  6,
  TRUE,
  NOW()
)
ON CONFLICT (slug) DO UPDATE SET
  sistema = EXCLUDED.sistema,
  modulo = EXCLUDED.modulo,
  ruta_app = EXCLUDED.ruta_app,
  titulo = EXCLUDED.titulo,
  resumen = EXCLUDED.resumen,
  keywords = EXCLUDED.keywords,
  prerrequisitos = EXCLUDED.prerrequisitos,
  preguntas_diagnosticas = EXCLUDED.preguntas_diagnosticas,
  pasos_detallados = EXCLUDED.pasos_detallados,
  campos_formulario = EXCLUDED.campos_formulario,
  trampas_y_errores = EXCLUDED.trampas_y_errores,
  preguntas_frecuentes = EXCLUDED.preguntas_frecuentes,
  captura_guia_url = COALESCE(EXCLUDED.captura_guia_url, public.veronica_conocimiento_sistema.captura_guia_url),
  captura_guia_caption = COALESCE(EXCLUDED.captura_guia_caption, public.veronica_conocimiento_sistema.captura_guia_caption),
  prioridad = EXCLUDED.prioridad,
  activo = TRUE,
  updated_at = NOW();

INSERT INTO public.veronica_conocimiento_sistema (
  slug, sistema, modulo, ruta_app, titulo, resumen, keywords,
  prerrequisitos, preguntas_diagnosticas, pasos_detallados,
  campos_formulario, trampas_y_errores, preguntas_frecuentes,
  captura_guia_url, captura_guia_caption, prioridad, activo, updated_at
) VALUES (
  $s$pos-errores-preguntas-basicas$s$,
  $sys$SoftCreate POS$sys$,
  $mod$Solución de Problemas y Preguntas Básicas de SoftCreate POS$mod$,
  $rt$/pos$rt$,
  $tit$Guía rápida de solución de errores frecuentes y dudas básicas en SoftCreate POS$tit$,
  $res$Respuestas directas a los errores más comunes y preguntas básicas de usuarios nuevos en SoftCreate POS.$res$,
  ARRAY[$kw$error$kw$, $kw$problema$kw$, $kw$no funciona$kw$, $kw$no sirve$kw$, $kw$no aparece$kw$, $kw$no me deja$kw$, $kw$ayuda$kw$, $kw$como hago$kw$, $kw$se trabo$kw$, $kw$no carga$kw$, $kw$no encuentro$kw$, $kw$perdi$kw$, $kw$no puedo cobrar$kw$, $kw$no imprime$kw$, $kw$descuadre$kw$, $kw$stock insuficiente$kw$]::text[],
  $pre$$pre$,
  $diag$¿Qué mensaje exacto te aparece en pantalla? Si puedes, mándame una foto o captura de tu pantalla para ver exactamente qué está pasando y guiarte paso a paso.$diag$,
  $pas$DIAGNÓSTICO RÁPIDO DE LOS PROBLEMAS MÁS FRECUENTES:
1. *'Al cobrar en Credito la venta queda sin cliente o no suma la deuda':* Faltó seleccionar al cliente en el *lápiz azul* junto a *Cliente* Y/O faltó presionar el botón amarillo *¿Fiado? Presiona* → elegir cliente → *Guardar* (con mouse) ANTES de dar *Cobrar (Enter)*.
2. *'No aparece el botón de cobrar en el celular':* El botón verde *Cobrar* está abajo al lado del total; al tocarlo despliega los métodos de pago.
3. *'No encuentro Abonar Crédito en el celular':* Ese botón solo existe en la barra inferior de computador (escritorio >= 1200px).
4. *'Al cobrar no sale el ticket / no imprime nada':* Ve a *Configuración → Impresoras* y verifica que *Imprimir directo* esté **APAGADO (OFF)**.
5. *'Edité un crédito y le borró lo que debía el cliente':* Al editar un crédito con deuda, SIEMPRE hay que encender *¿Crédito antiguo?* antes de guardar.
6. *'No puedo editar el stock en Productos':* Una vez creado el stock de un almacén, solo se suma o resta desde *Inventario* (`/inventario`) en el menú izquierdo.
7. *'No me sale ningún movimiento en Inventario':* Debes escribir y **seleccionar** un producto en el buscador *...buscar*.
8. *'Dice No tienes permiso para hacer esta acción':* El administrador debe activar *Cobrar venta*, *Ver ganancias* o *Ver invertido* en *Configuración → Usuarios*.
9. *'Cerré la caja y se me cerró la sesión':* Es normal, el sistema cierra sesión automáticamente al finalizar el turno.
10. *'No me deja abrir Serialización':* Primero debes abrir tu caja en *Vender* (`/pos`).
11. *'El indicador de abajo a la derecha está rojo':* Tu internet está caído o muy lento; revisa el Wi-Fi antes de cobrar.
12. *'Cómo quito la nieve / decoraciones de Navidad':* Toca el botón con ícono de *copo de nieve* en la parte inferior del *menú lateral izquierdo* (en celular abre las 3 rayitas arriba a la izquierda; en la pantalla de Login está arriba a la derecha junto al sol/luna).
13. *'Ganancias o Tot. Invertido salen borrosas con candado':* Es por privacidad; haz clic sobre el botón con candado *Ver ganancias* o *Ver dinero invertido* (requiere permiso *Ver ganancias* o *Ver invertido* en *Configuración → Usuarios*).$pas$,
  $jb$[]$jb$::jsonb,
  $tr$Si el error es un fallo de base de datos, pantalla en blanco que no se corrige recargando, o necesitas corregir/anular una venta o eliminar un crédito existente, escalar al ingeniero Johan Calderón (3116025328).$tr$,
  $faq$• *¿Puedo usar SoftCreate POS desde el celular?* Sí, puedes vender, ver Dashboard, consultar créditos e inventario; solo *Abonar Crédito* y la reimpresión de PDFs desde historiales requieren computador (PC).$faq$,
  NULL,
  NULL,
  7,
  TRUE,
  NOW()
)
ON CONFLICT (slug) DO UPDATE SET
  sistema = EXCLUDED.sistema,
  modulo = EXCLUDED.modulo,
  ruta_app = EXCLUDED.ruta_app,
  titulo = EXCLUDED.titulo,
  resumen = EXCLUDED.resumen,
  keywords = EXCLUDED.keywords,
  prerrequisitos = EXCLUDED.prerrequisitos,
  preguntas_diagnosticas = EXCLUDED.preguntas_diagnosticas,
  pasos_detallados = EXCLUDED.pasos_detallados,
  campos_formulario = EXCLUDED.campos_formulario,
  trampas_y_errores = EXCLUDED.trampas_y_errores,
  preguntas_frecuentes = EXCLUDED.preguntas_frecuentes,
  captura_guia_url = COALESCE(EXCLUDED.captura_guia_url, public.veronica_conocimiento_sistema.captura_guia_url),
  captura_guia_caption = COALESCE(EXCLUDED.captura_guia_caption, public.veronica_conocimiento_sistema.captura_guia_caption),
  prioridad = EXCLUDED.prioridad,
  activo = TRUE,
  updated_at = NOW();

INSERT INTO public.veronica_conocimiento_sistema (
  slug, sistema, modulo, ruta_app, titulo, resumen, keywords,
  prerrequisitos, preguntas_diagnosticas, pasos_detallados,
  campos_formulario, trampas_y_errores, preguntas_frecuentes,
  captura_guia_url, captura_guia_caption, prioridad, activo, updated_at
) VALUES (
  $s$softcreate-facturacion-planes-pagos$s$,
  $sys$SoftCreate General$sys$,
  $mod$Facturación, Suscripciones, Planes y Pagos SoftCreate$mod$,
  $rt$WhatsApp / Correo$rt$,
  $tit$Reglas de facturación 20-a-20, Índice de Consumo ($100k–$250k), planes con descuento, Primer Mes Gratis y pagos$tit$,
  $res$Reglas oficiales de cobro de suscripción SoftCreate: corte 20 al 20 (mes vencido), tarifa dinámica $100.000 a $250.000 COP, planes Trimestral (-5%), Semestral (-10%), Anual (-16,7% / pagas 10 meses), Primer Mes Gratis, pagos Nequi/Corresponsal (3116025328) y Efectivo.$res$,
  ARRAY[$kw$factura$kw$, $kw$suscripcion$kw$, $kw$mensualidad$kw$, $kw$plan$kw$, $kw$trimestral$kw$, $kw$semestral$kw$, $kw$anual$kw$, $kw$descuento$kw$, $kw$indice de consumo$kw$, $kw$cuanto cuesta$kw$, $kw$precio$kw$, $kw$nequi$kw$, $kw$corresponsal$kw$, $kw$efectivo$kw$, $kw$mes gratis$kw$, $kw$suspension$kw$, $kw$3116025328$kw$]::text[],
  $pre$$pre$,
  $diag$Para clientes que preguntan por su factura puntual, usa SIEMPRE la herramienta `consultar_factura_y_desglose` o `cotizar_planes_suscripcion` (nunca inventes montos).$diag$,
  $pas$• *Ciclo 20 al 20 (mes vencido):* Del 21 del mes anterior al 20 del mes actual se cobra a nombre del mes vencido (ej. del 21 nov al 20 dic = Noviembre). Desde el día 21 ya corre el mes nuevo.
• *Fechas de envío (Correo + WhatsApp):* Día 20 emisión; Días 25 y 28 recordatorio SOLO si sigue pendiente; Día 2 alerta de suspensión para el Día 3.
• *Índice de Consumo ($100.000 piso a $250.000 techo COP):* Ventas mes (45%, est. 250) + Cierres caja (30%, est. 50) + Sucursales extra (10%, base 1, est. +2) + Cajas extra (7%, base 1, est. +2) + Almacenes extra (4%, base 1, est. +2) + Usuarios extra (4%, base 2, est. +4). Fórmula: `M = $100.000 + ($150.000 × I)`.
• *Planes con descuento (pago el mismo día):* Trimestral `-5%` (`M×3×0.95`), Semestral `-10%` (`M×6×0.90`), Anual `-16,7%` (pagas 10 meses = `M×10`). Mientras esté prepagado no llegan facturas mensuales.
• *Primer Mes Gratis:* Empresas nuevas disfrutan 30 días $0; si piden plan con descuento de una vez, se reserva para después de medir el consumo del primer mes.
• *Pagos:* Nequi / Corresponsal al *3116025328* enviando foto nítida del comprobante por este chat para sello *PAGADO* automático; o *Efectivo* dando valor, empresa, fecha y a quién entregó para confirmación con Johan Calderón (3116025328).$pas$,
  $jb$[]$jb$::jsonb,
  $tr$Nunca apruebes un pago en efectivo sola ni inventes cifras sin llamar a las herramientas de consulta.$tr$,
  $faq$• *¿Cuál es el contacto del programador / soporte técnico nivel 2?* Ingeniero Johan Calderón al WhatsApp/Teléfono 3116025328 (con Johan directamente, llámalo solo 'Johan').$faq$,
  NULL,
  NULL,
  5,
  TRUE,
  NOW()
)
ON CONFLICT (slug) DO UPDATE SET
  sistema = EXCLUDED.sistema,
  modulo = EXCLUDED.modulo,
  ruta_app = EXCLUDED.ruta_app,
  titulo = EXCLUDED.titulo,
  resumen = EXCLUDED.resumen,
  keywords = EXCLUDED.keywords,
  prerrequisitos = EXCLUDED.prerrequisitos,
  preguntas_diagnosticas = EXCLUDED.preguntas_diagnosticas,
  pasos_detallados = EXCLUDED.pasos_detallados,
  campos_formulario = EXCLUDED.campos_formulario,
  trampas_y_errores = EXCLUDED.trampas_y_errores,
  preguntas_frecuentes = EXCLUDED.preguntas_frecuentes,
  captura_guia_url = COALESCE(EXCLUDED.captura_guia_url, public.veronica_conocimiento_sistema.captura_guia_url),
  captura_guia_caption = COALESCE(EXCLUDED.captura_guia_caption, public.veronica_conocimiento_sistema.captura_guia_caption),
  prioridad = EXCLUDED.prioridad,
  activo = TRUE,
  updated_at = NOW();

INSERT INTO public.veronica_conocimiento_sistema (
  slug, sistema, modulo, ruta_app, titulo, resumen, keywords,
  prerrequisitos, preguntas_diagnosticas, pasos_detallados,
  campos_formulario, trampas_y_errores, preguntas_frecuentes,
  captura_guia_url, captura_guia_caption, prioridad, activo, updated_at
) VALUES (
  $s$softbook-acceso-onboarding-navegacion$s$,
  $sys$SoftBook$sys$,
  $mod$Acceso, Onboarding, Roles y Navegación$mod$,
  $rt$/login$rt$,
  $tit$Cómo entrar a SoftBook con Google, crear tu salón o unirte por invitación, roles y navegación$tit$,
  $res$SoftBook inicia sesión 100% con Google OAuth (`/login`), crea negocio o conecta invitaciones en `/onboarding`, y navega por 6 pestañas (Agenda, Clientas, Servicios y Equipo, Recordatorios, WhatsApp y Ajustes) según el rol.$res$,
  ARRAY[$kw$softbook$kw$, $kw$login softbook$kw$, $kw$iniciar sesion softbook$kw$, $kw$google$kw$, $kw$onboarding$kw$, $kw$invitacion$kw$, $kw$equipo$kw$, $kw$roles$kw$, $kw$propietaria$kw$, $kw$administradora$kw$, $kw$recepcion$kw$, $kw$especialista$kw$, $kw$worker$kw$, $kw$tema oscuro$kw$, $kw$cerrar sesion$kw$, $kw$sede$kw$, $kw$alerta recepcion$kw$]::text[],
  $pre$Cuenta de Google (Gmail).$pre$,
  $diag$¿Estás intentando entrar por primera vez a SoftBook, unirte a un salón al que te invitaron, o no te aparece alguna pestaña del menú?$diag$,
  $pas$INICIAR SESIÓN (`/login`):
1. En SoftBook NO hay usuario y contraseña: haz clic en *Continuar con Google* y elige tu cuenta Gmail.

PRIMERA VEZ (`/onboarding`):
• *Si te invitaron a un salón:* haz clic en *¿Te invitaron a un equipo?* (debes haber entrado con el MISMO correo Gmail al que te invitaron).
• *Si vas a crear tu propio salón:* escribe el *Nombre del negocio* y haz clic en *Ir a mi Agenda* (se configura automáticamente en horario Lun–Sáb 8am–6pm, salida máx. 8pm, Dom cerrado, moneda COP).

MENÚ Y ROLES:
• Pestañas arriba (PC) o barra inferior (celular): *Agenda* (`/`), *Clientas* (`/clientes`), *Servicios y Equipo* (`/equipo`), *Recordatorios* (`/recordatorios`, oculta para Especialistas), *WhatsApp* (`/whatsapp`) y *Ajustes* (`/ajustes`).
• Arriba a la derecha: selector de sede (si tienes más de 1 negocio), botón *Luna/Sol* (modo oscuro/claro), tu rol (*Propietaria*, *Administradora*, *Recepción*, *Especialista*) y botón *Cerrar sesión*.
• *Barra roja de alerta global:* Cuando una clienta pide hablar con recepción en WhatsApp, aparece una barra arriba con sonido en 3 llamados (0, 30 y 60 min) y botones *Atender en WhatsApp* y *Ya atendida*.$pas$,
  $jb$[{"campo":"Continuar con Google (Login)","tipo":"botón OAuth","obligatorio":true,"valor_defecto":"N/A","nota":"Único método de ingreso en SoftBook."},{"campo":"Nombre del negocio (Onboarding)","tipo":"texto","obligatorio":true,"valor_defecto":"","nota":"Obligatorio para crear negocio nuevo."}]$jb$::jsonb,
  $tr$• *'Le di a ¿Te invitaron a un equipo? y no hizo nada':* Si tu correo Gmail no coincide exactamente con la invitación activa, el botón vuelve a quedar igual sin mostrar aviso. Verifica que entraste con el correo Gmail exacto al que te invitaron.
• *'No puedo entrar a WhatsApp ni Recordatorios' (rol Especialista / worker):* Es normal; las especialistas solo pueden ver su agenda, clientas (solo lectura) y servicios/comisiones, pero *WhatsApp* y *Recordatorios* muestran *Acceso restringido*.$tr$,
  $faq$• *¿Por qué al cambiar de pestaña en SoftBook no se borra lo que estaba buscando?* Porque SoftBook mantiene las pestañas abiertas en memoria (*keep-alive*) para trabajar rápido sin perder filtros.$faq$,
  NULL,
  NULL,
  7,
  TRUE,
  NOW()
)
ON CONFLICT (slug) DO UPDATE SET
  sistema = EXCLUDED.sistema,
  modulo = EXCLUDED.modulo,
  ruta_app = EXCLUDED.ruta_app,
  titulo = EXCLUDED.titulo,
  resumen = EXCLUDED.resumen,
  keywords = EXCLUDED.keywords,
  prerrequisitos = EXCLUDED.prerrequisitos,
  preguntas_diagnosticas = EXCLUDED.preguntas_diagnosticas,
  pasos_detallados = EXCLUDED.pasos_detallados,
  campos_formulario = EXCLUDED.campos_formulario,
  trampas_y_errores = EXCLUDED.trampas_y_errores,
  preguntas_frecuentes = EXCLUDED.preguntas_frecuentes,
  captura_guia_url = COALESCE(EXCLUDED.captura_guia_url, public.veronica_conocimiento_sistema.captura_guia_url),
  captura_guia_caption = COALESCE(EXCLUDED.captura_guia_caption, public.veronica_conocimiento_sistema.captura_guia_caption),
  prioridad = EXCLUDED.prioridad,
  activo = TRUE,
  updated_at = NOW();

INSERT INTO public.veronica_conocimiento_sistema (
  slug, sistema, modulo, ruta_app, titulo, resumen, keywords,
  prerrequisitos, preguntas_diagnosticas, pasos_detallados,
  campos_formulario, trampas_y_errores, preguntas_frecuentes,
  captura_guia_url, captura_guia_caption, prioridad, activo, updated_at
) VALUES (
  $s$softbook-agenda-vistas-filtros$s$,
  $sys$SoftBook$sys$,
  $mod$Agenda - Vistas, Filtros y Lectura del Calendario$mod$,
  $rt$/$rt$,
  $tit$Cómo usar la Agenda de SoftBook (vistas Día, Semana, Mes, Lista, filtros, colores y por qué no se ven canceladas)$tit$,
  $res$Operación de la pantalla principal Agenda (`/`): 4 vistas, botón Ver 24h, barra lateral de filtros y KPIs, buscador en vivo, códigos de color/badges y regla clave de citas canceladas ocultas.$res$,
  ARRAY[$kw$agenda$kw$, $kw$calendario$kw$, $kw$vista dia$kw$, $kw$vista semana$kw$, $kw$vista mes$kw$, $kw$vista lista$kw$, $kw$ver 24h$kw$, $kw$filtros$kw$, $kw$canceladas no salen$kw$, $kw$no veo cita cancelada$kw$, $kw$sobreagendada$kw$, $kw$valoracion$kw$, $kw$bot ia$kw$, $kw$relevo$kw$, $kw$mini calendario$kw$, $kw$buscar cita$kw$, $kw$anticipo$kw$, $kw$badge anticipo$kw$, $kw$saldo restante$kw$]::text[],
  $pre$Haber iniciado sesión en SoftBook.$pre$,
  $diag$¿En qué vista estás (*Día*, *Semana*, *Mes* o *Lista*)? ¿Estás buscando una cita específica o no te aparece una cita cancelada/reprogramada?$diag$,
  $pas$NAVEGACIÓN SUPERIOR DE LA AGENDA (`/`):
• Izquierda: flechas `<` / `>` y botón *Hoy* para moverte de fecha (en celular toca *Filtros* para abrir la barra lateral).
• Derecha: selector de vista (*Día*, *Semana*, *Mes*, *Lista*), buscador *Buscar clienta o servicio...*, botón *Ver 24h* (en vista Día para ver de 00:00 a 24:00), botón de refrescar (`↻`), campana de *Reconfirmación mañana* (si hay pendientes) y botón principal *Nueva Cita* (`+`).

BARRA LATERAL IZQUIERDA:
• 3 indicadores clicables: *Citas hoy* (salta a hoy), *Mañana 24h* (abre pendientes de reconfirmar mañana) y *Sofía WA* (lleva a `/whatsapp`).
• Selectores: *Ver agenda por*, *Especialista* (con casillas para prender/apagar columnas individuales) y *Estado de la reserva* (*Mostrar todas*, *Agendadas*, *Confirmadas*, *Completadas*, *Canceladas*, *No asistió*).
• *Mini calendario* para saltar rápido a cualquier día y sección *Herramientas* (*Reconfirmar mañana*, *Lista de espera*, *Importar / Exportar Excel*).

QUÉ SIGNIFICAN LAS ETIQUETAS Y BADGES EN LAS TARJETAS DE CITA:
• *Anticipo $XX.XXX* (badge destacado en Día, Semana, Mes y Lista) = La cita tiene un anticipo informativo registrado (`paid_amount > 0`).
• `Val.` = Valoración capilar.
• `Sobreag.` (borde punteado amarillo) = Cita sobreagendada simultánea.
• `Canc. y reag.` = Cancelada y reagendada automáticamente por el bot Sofía.
• `1/2`, `2/2` = Procedimiento partido en varias partes.
• Ícono flechas cruzadas + `Relevo ·` = Tramo entregado a otra especialista.
• Ícono robot = Agendada o modificada por Sofía IA.
• Bloque semitransparente rayado debajo = *Tiempo extra*.$pas$,
  $jb$[]$jb$::jsonb,
  $tr$• ⚠️ *'Cancelé una cita o la marqué No asistió y desapareció de la Agenda':* En vistas *Día*, *Semana* y *Mes*, cuando el filtro *Estado de la reserva* está en *Mostrar todas*, las citas *Canceladas* y *No asistió* normales se OCULTAN automáticamente (solo quedan visibles las *Canceladas y reagendadas* por el bot). Para verlas, cambia *Estado de la reserva* a *Canceladas* o *No asistió*, o pasa a la vista *Lista*.
• *Banner amarillo 'Horario abierto 24 h activo':* Aparece si tus horarios están 00:00–23:59 todos los días; haz clic en *Configurar horarios* para ir a *Ajustes* y definir apertura/cierre reales.
• *Columna 'Nombre · Inactiva':* Si desactivaste una trabajadora que aún tenía citas futuras, sigue apareciendo su columna en modo lectura para que puedas reasignarlas.$tr$,
  $faq$• *¿Cómo agendo rápido en un hueco libre de una estilista?* En vista *Día*, simplemente haz clic directo sobre el espacio vacío en la columna de esa estilista (aparece `+ Agendar`) — abre *Nueva Cita* ya con la fecha, estilista y hora precargadas.$faq$,
  NULL,
  NULL,
  8,
  TRUE,
  NOW()
)
ON CONFLICT (slug) DO UPDATE SET
  sistema = EXCLUDED.sistema,
  modulo = EXCLUDED.modulo,
  ruta_app = EXCLUDED.ruta_app,
  titulo = EXCLUDED.titulo,
  resumen = EXCLUDED.resumen,
  keywords = EXCLUDED.keywords,
  prerrequisitos = EXCLUDED.prerrequisitos,
  preguntas_diagnosticas = EXCLUDED.preguntas_diagnosticas,
  pasos_detallados = EXCLUDED.pasos_detallados,
  campos_formulario = EXCLUDED.campos_formulario,
  trampas_y_errores = EXCLUDED.trampas_y_errores,
  preguntas_frecuentes = EXCLUDED.preguntas_frecuentes,
  captura_guia_url = COALESCE(EXCLUDED.captura_guia_url, public.veronica_conocimiento_sistema.captura_guia_url),
  captura_guia_caption = COALESCE(EXCLUDED.captura_guia_caption, public.veronica_conocimiento_sistema.captura_guia_caption),
  prioridad = EXCLUDED.prioridad,
  activo = TRUE,
  updated_at = NOW();

INSERT INTO public.veronica_conocimiento_sistema (
  slug, sistema, modulo, ruta_app, titulo, resumen, keywords,
  prerrequisitos, preguntas_diagnosticas, pasos_detallados,
  campos_formulario, trampas_y_errores, preguntas_frecuentes,
  captura_guia_url, captura_guia_caption, prioridad, activo, updated_at
) VALUES (
  $s$softbook-nueva-cita$s$,
  $sys$SoftBook$sys$,
  $mod$Agenda - Agendar Nueva Cita$mod$,
  $rt$/$rt$,
  $tit$Cómo agendar una Nueva Cita en SoftBook (clienta, combo, duración, horario, anticipo en Paso 4, citas simultáneas y comisión)$tit$,
  $res$Flujo completo de 4 pasos del modal 'Agendar nueva cita' (`NewAppointmentModal`): elegir o crear clienta, seleccionar 1 o varios servicios, ajustar duración en combos, elegir fecha/estilista/horario, Paso 4 con Forma de pago, campo Anticipo (sin placeholder y con cálculo de Saldo restante en tiempo real), estado, comisión 40+2 y consentimiento WhatsApp.$res$,
  ARRAY[$kw$nueva cita$kw$, $kw$agendar cita$kw$, $kw$crear cita$kw$, $kw$combo$kw$, $kw$duracion$kw$, $kw$reducir duracion$kw$, $kw$citas simultaneas$kw$, $kw$fuera de horario$kw$, $kw$consentimiento whatsapp$kw$, $kw$comision 40+2$kw$, $kw$anticipo$kw$, $kw$anticipo cita$kw$, $kw$anticipo paso 4$kw$, $kw$saldo restante$kw$, $kw$no me deja guardar cita$kw$, $kw$agendar$kw$]::text[],
  $pre$Tener rol *Propietaria*, *Administradora* o *Recepción* (el rol *Especialista* no puede crear citas).$pre$,
  $diag$¿La cita es de un solo bloque o la vas a partir en varias partes? ¿Ya tienes creada a la clienta y va a dejar algún anticipo?$diag$,
  $pas$1. En *Agenda* (`/`), haz clic en *Nueva Cita* (`+`) arriba a la derecha, o haz clic directo en un espacio vacío de una especialista en la vista *Día*.
2. *PASO 1 — Clienta:*
   • Elige una existente en *Seleccionar clienta* (puedes filtrar escribiendo en *Filtrar lista (opcional)*).
   • O toca *+ Nueva clienta*, escribe *Nombre de la clienta* y *Teléfono WhatsApp*, y pulsa *Guardar y seleccionar*.
3. *PASO 2 — Procedimiento / Ficha técnica:*
   • Elige un procedimiento en *-- Selecciona un procedimiento --* (puedes agregar varios para armar un combo).
   • *(Solo en combos de 2+ servicios)* Aparece *Duración de la cita* por si necesitas reducir la duración total del combo.
   • Opcionalmente elige *Tiempo extra en agenda (opcional)* o marca *Permitir hora fuera de horario de entrada*.
4. *PASO 3 — Día, especialista y horario:*
   • *(Opcional)* Marca *Permitir citas simultáneas* si necesitas sobreagendar en un horario ya ocupado.
   • Elige *Fecha de la cita* (o botones rápidos *Hoy*, *Mañana*, *+2d*) y *Comisionista / Especialista* (*Cualquier niña disponible* o una puntual).
   • Selecciona la *Hora de inicio* en los cupos disponibles y la(s) especialista(s) en *Niña que atenderá* (o *Elige N niñas* si requiere 2).
5. *PASO 4 — Pago, estado y confirmación WhatsApp:*
   • *Forma de pago* (por defecto *Por definir*).
   • *Anticipo* (opcional, campo numérico limpio sin placeholder): si la clienta dejó anticipo, digita el monto en pesos. Al escribirlo, debajo aparece automáticamente en verde *Saldo restante: $XX.XXX* en tiempo real (y si la cita está dividida en partes aclara *· Se registra únicamente en Parte 1*). No puede superar el total del procedimiento ni ser negativo.
   • *Estado inicial de la cita* (*Agendada* para que envíe recordatorio 24h, o *Ya confirmada*).
   • *Comisión por este procedimiento (opcional)* (ej. `45000` o formato suma `40+2` = `$42.000`) y *Nota / Ficha técnica (opcional)*.
   • Revisa la casilla de autorización de WhatsApp.
6. Haz clic en *Guardar Cita*. Verás la tarjeta *¡Cita agendada! ✨* con el estado real del envío de confirmación por WhatsApp a la clienta y a la especialista, y en la Agenda la cita mostrará el badge *Anticipo $XX.XXX* si registraste uno.$pas$,
  $jb$[{"campo":"Seleccionar clienta / + Nueva clienta","tipo":"select o creación rápida","obligatorio":true,"valor_defecto":"","nota":"Si creas nueva, exige Nombre y Teléfono WhatsApp."},{"campo":"Procedimiento / Ficha técnica","tipo":"select múltiple","obligatorio":true,"valor_defecto":"","nota":"Cada procedimiento puede agregarse 1 vez aquí (para cantidades ×2 se usa Editar cita)."},{"campo":"Duración de la cita","tipo":"select","obligatorio":false,"valor_defecto":"Suma de procedimientos","nota":"Solo aparece si hay 2 o más procedimientos."},{"campo":"Permitir hora fuera de horario / Permitir citas simultáneas","tipo":"checkboxes","obligatorio":false,"valor_defecto":"Desmarcados","nota":"Activar si necesitas forzar fuera de horario o sobreagendar."},{"campo":"Fecha / Especialista / Hora de inicio","tipo":"date + selects","obligatorio":true,"valor_defecto":"Fecha actual","nota":"Calcula disponibilidad real en vivo."},{"campo":"Forma de pago / Estado inicial","tipo":"selects","obligatorio":false,"valor_defecto":"Por definir / Agendada","nota":"'Agendada' programa recordatorio automático."},{"campo":"Anticipo (Paso 4)","tipo":"número (min 0, sin placeholder)","obligatorio":false,"valor_defecto":"Vacío (0)","nota":"Calcula 'Saldo restante' en vivo; no puede superar el total ni ser negativo. Es informativo para la agenda (el dinero real/devolución se gestiona en SoftCreate POS)."},{"campo":"Comisión (opcional)","tipo":"texto (ej. 45000 o 40+2)","obligatorio":false,"valor_defecto":"Regla automática","nota":"Números menores a 1000 en sumas se multiplican por 1.000."}]$jb$::jsonb,
  $tr$• *El botón 'Guardar Cita' aparece deshabilitado:* Mira el texto a la izquierda del botón en el pie del modal — ahí te dice exactamente qué falta (ej. *Elige o crea la clienta*, *Elige el procedimiento*, *Elige un horario*, o si el *Anticipo* supera el valor total de la cita).
• *El anticipo en SoftBook es informativo para la agenda:* Para registrar la entrada real del dinero en caja, devolverlo o aplicarlo como saldo a favor al facturar, gestiónalo también en *SoftCreate POS* (*Vender → Anticipos*).
• *No salen horas disponibles:* Verifica si el salón está cerrado ese día en *Ajustes*, si la especialista tiene *Día libre* / *Almuerzo fijado*, o si la duración del combo excede la *Salida máx.* (puedes marcar *Permitir hora fuera de horario* o *Permitir citas simultáneas* si corresponde).
• *No puedo marcar la casilla de WhatsApp:* La clienta no tiene teléfono guardado; agrégaselo en *Clientas*.$tr$,
  $faq$• *¿La clienta recibe WhatsApp apenas guardo la cita?* Sí, si tiene teléfono, casilla de WhatsApp autorizada y tu canal está Activo en *WhatsApp* (además, la especialista también recibe aviso).$faq$,
  NULL,
  NULL,
  9,
  TRUE,
  NOW()
)
ON CONFLICT (slug) DO UPDATE SET
  sistema = EXCLUDED.sistema,
  modulo = EXCLUDED.modulo,
  ruta_app = EXCLUDED.ruta_app,
  titulo = EXCLUDED.titulo,
  resumen = EXCLUDED.resumen,
  keywords = EXCLUDED.keywords,
  prerrequisitos = EXCLUDED.prerrequisitos,
  preguntas_diagnosticas = EXCLUDED.preguntas_diagnosticas,
  pasos_detallados = EXCLUDED.pasos_detallados,
  campos_formulario = EXCLUDED.campos_formulario,
  trampas_y_errores = EXCLUDED.trampas_y_errores,
  preguntas_frecuentes = EXCLUDED.preguntas_frecuentes,
  captura_guia_url = COALESCE(EXCLUDED.captura_guia_url, public.veronica_conocimiento_sistema.captura_guia_url),
  captura_guia_caption = COALESCE(EXCLUDED.captura_guia_caption, public.veronica_conocimiento_sistema.captura_guia_caption),
  prioridad = EXCLUDED.prioridad,
  activo = TRUE,
  updated_at = NOW();

INSERT INTO public.veronica_conocimiento_sistema (
  slug, sistema, modulo, ruta_app, titulo, resumen, keywords,
  prerrequisitos, preguntas_diagnosticas, pasos_detallados,
  campos_formulario, trampas_y_errores, preguntas_frecuentes,
  captura_guia_url, captura_guia_caption, prioridad, activo, updated_at
) VALUES (
  $s$softbook-citas-divididas$s$,
  $sys$SoftBook$sys$,
  $mod$Agenda - Partir Procedimiento en Partes$mod$,
  $rt$/$rt$,
  $tit$Cómo partir un procedimiento largo en 2 a 4 partes (mañana/tarde o días distintos) sin duplicar el cobro ni el anticipo$tit$,
  $res$Opción 'Partir procedimiento en partes' dentro de Agendar nueva cita: divide un tratamiento de >= 30 min en 2, 3 o 4 bloques cronológicos (mismo día o días distintos) registrando tanto el cobro total como el anticipo 1 sola vez en la Parte 1.$res$,
  ARRAY[$kw$partir cita$kw$, $kw$partir procedimiento$kw$, $kw$cita dividida$kw$, $kw$partes$kw$, $kw$parte 1$kw$, $kw$parte 2$kw$, $kw$dos dias$kw$, $kw$mañana y tarde$kw$, $kw$split$kw$, $kw$mitad y mitad$kw$, $kw$anticipo cita dividida$kw$]::text[],
  $pre$La duración total del procedimiento seleccionado debe ser de al menos **30 minutos**.$pre$,
  $diag$¿En cuántas partes quieres dividir el procedimiento (2, 3 o 4) y van a ser el mismo día o en días distintos?$diag$,
  $pas$1. Abre *Nueva Cita* (`+`), elige clienta y el procedimiento (o combo).
2. En el Paso 2, marca la casilla *Partir procedimiento en partes (ej. mañana y tarde)*.
3. El sistema divide automáticamente en 2 partes (puedes pulsar *+ Agregar parte* hasta 4 partes, *Quitar* o *Mitad y mitad*).
4. En cada tarjeta (*Parte 1 de N*, *Parte 2 de N*...):
   • Elige *Fecha*, *Duración de esta parte* (las partes deben sumar exactamente la duración total), *Especialista*, *Tiempo extra* y *Hora de inicio*.
   • Cada parte solo deja elegir horarios **posteriores** al fin de la parte anterior.
5. En el Paso 4 completa forma de pago, *Anticipo* (si aplica), estado y haz clic en *Guardar en N partes*.
• Tanto el valor total como el *Anticipo* quedan registrados **ÚNICAMENTE en la Parte 1** (las Partes 2 a 4 quedan en `$0 · Cobro en Parte 1` y `paid_amount = 0` para jamás duplicar ingresos ni anticipos) y la clienta recibe 1 solo mensaje unificado con las horas de cada parte.$pas$,
  $jb$[{"campo":"Partir procedimiento en partes","tipo":"checkbox","obligatorio":false,"valor_defecto":"OFF","nota":"Visible cuando duración >= 30 min."},{"campo":"Duración / Fecha / Especialista / Hora por cada parte","tipo":"tarjetas por parte (2 a 4)","obligatorio":true,"valor_defecto":"División equitativa","nota":"La suma de duraciones debe coincidir con el total y respetar orden cronológico."},{"campo":"Anticipo (Paso 4)","tipo":"número (sin placeholder)","obligatorio":false,"valor_defecto":"Vacío (0)","nota":"En citas divididas se registra únicamente en Parte 1 para no duplicar."}]$jb$::jsonb,
  $tr$• *Error 'Las partes del procedimiento no pueden cruzarse en horario':* La Parte 2 (o siguiente) debe iniciar después de que termine la parte anterior (incluyendo tiempo extra).
• *'¿Por qué la Parte 2 sale en $0 y no deja editar anticipo?':* Es a propósito para no cobrar ni sumar anticipos doble; desde el detalle de la Parte 2 tienes el botón *Ir a Parte 1 (cobro)* donde se gestiona el anticipo y cobro completo.
• *Al cancelar cualquier parte de una cita dividida con anticipo:* El sistema detecta el anticipo de la Parte 1 y muestra el modal de alerta con el monto exacto para gestionarlo en el POS.$tr$,
  $faq$• *¿Pueden atender especialistas distintas la Parte 1 y la Parte 2?* Sí, cada parte tiene su propio selector de especialista.$faq$,
  NULL,
  NULL,
  7,
  TRUE,
  NOW()
)
ON CONFLICT (slug) DO UPDATE SET
  sistema = EXCLUDED.sistema,
  modulo = EXCLUDED.modulo,
  ruta_app = EXCLUDED.ruta_app,
  titulo = EXCLUDED.titulo,
  resumen = EXCLUDED.resumen,
  keywords = EXCLUDED.keywords,
  prerrequisitos = EXCLUDED.prerrequisitos,
  preguntas_diagnosticas = EXCLUDED.preguntas_diagnosticas,
  pasos_detallados = EXCLUDED.pasos_detallados,
  campos_formulario = EXCLUDED.campos_formulario,
  trampas_y_errores = EXCLUDED.trampas_y_errores,
  preguntas_frecuentes = EXCLUDED.preguntas_frecuentes,
  captura_guia_url = COALESCE(EXCLUDED.captura_guia_url, public.veronica_conocimiento_sistema.captura_guia_url),
  captura_guia_caption = COALESCE(EXCLUDED.captura_guia_caption, public.veronica_conocimiento_sistema.captura_guia_caption),
  prioridad = EXCLUDED.prioridad,
  activo = TRUE,
  updated_at = NOW();

INSERT INTO public.veronica_conocimiento_sistema (
  slug, sistema, modulo, ruta_app, titulo, resumen, keywords,
  prerrequisitos, preguntas_diagnosticas, pasos_detallados,
  campos_formulario, trampas_y_errores, preguntas_frecuentes,
  captura_guia_url, captura_guia_caption, prioridad, activo, updated_at
) VALUES (
  $s$softbook-detalle-editar-reprogramar-cancelar$s$,
  $sys$SoftBook$sys$,
  $mod$Agenda - Detalle, Editar, Anticipos, Reprogramar, Cancelar y No Asistió$mod$,
  $rt$/$rt$,
  $tit$Cómo gestionar una cita existente: confirmar, editar servicios/especialista, anticipo, tiempo extra, reprogramar, cancelar con alerta de anticipo y reintentar WhatsApp$tit$,
  $res$Todas las acciones al hacer clic sobre una cita en la Agenda (`AppointmentDetailModal`, `EditAppointmentServicesModal`, `RescheduleModal`, `BookingReceipt`), incluyendo gestión de Anticipo y el aviso obligatorio con el monto al cancelar o marcar No asistió una cita con anticipo.$res$,
  ARRAY[$kw$detalle cita$kw$, $kw$editar cita$kw$, $kw$cambiar especialista$kw$, $kw$agregar servicio$kw$, $kw$tiempo extra$kw$, $kw$abono cita$kw$, $kw$anticipo$kw$, $kw$editar anticipo$kw$, $kw$cancelar con anticipo$kw$, $kw$devolucion anticipo softbook$kw$, $kw$reprogramar$kw$, $kw$mover cita$kw$, $kw$cancelar cita$kw$, $kw$no asistio$kw$, $kw$confirmar cita$kw$, $kw$reintentar confirmacion$kw$, $kw$editar comision$kw$]::text[],
  $pre$Rol *Propietaria*, *Administradora* o *Recepción* y que la cita no esté cerrada (`Completada`, `Cancelada` o `No asistió`).$pre$,
  $diag$¿Qué quieres hacer con esa cita: confirmarla, cambiarle la fecha/hora (reprogramar), agregarle otro procedimiento, cambiar de especialista, registrar/editar el anticipo o cancelarla?$diag$,
  $pas$Haz clic sobre cualquier tarjeta de cita en la Agenda para abrir *Detalle de la cita*:

• *Confirmar cita:* botón *Confirmar* abajo a la derecha (solo si aún está *Agendada*; avisa a las especialistas por WhatsApp).
• *Editar servicios, cantidades (×2), especialista o notas:* botón *Editar cita* (o *Editar / + Agregar* o *Cambiar*): permite sumar servicios adicionales (incluso repetir uno ya incluido en *Ya incluidos*), crear uno nuevo rápido (*Crear nuevo en catálogo*), ajustar duración en combos o cambiar especialista (notifica por WhatsApp a especialista saliente, entrante y clienta).
• *Editar comisión de una especialista:* haz clic en el ícono de *lápiz* (`✏️`) al lado del valor de comisión → escribe el monto (ej. `45000` o `40+2`) → *OK* (no disponible si ya está marcada como Pagada).
• *Tiempo extra en agenda:* en la tarjeta *Tiempo extra en agenda*, elige los minutos en el desplegable y haz clic en *Aplicar*.
• *Registrar o editar un Anticipo:* en la tarjeta *Anticipo* (disponible en citas normales o en Parte 1 de citas divididas), haz clic en *+ Anticipo* (o *Editar anticipo*) → escribe el valor del anticipo (no puede superar el total), elige el método (por defecto *Nequi*) y *Referencia Nequi / comprobante (opcional)* → clic en *Guardar anticipo*. Muestra *Anticipo: $X · Saldo: $Y* y actualiza el badge en la Agenda.
• *Reprogramar fecha/hora:* clic en *Reprogramar* → elige nueva fecha (o *Hoy*/*Mañana*), marca opcionalmente *Fuera de horario* o *Permitir citas simultáneas*, selecciona *Nueva hora de inicio*, especialista y *Motivo del cambio* → *Guardar nuevo horario*.
• *Cancelar cita o marcar No asistió:* botones rojos *Cancelar cita* o *No asistió*.
  - **SI LA CITA TIENE ANTICIPO REGISTRADO (`paid_amount > 0`, incluso en Parte 1 de cita dividida):** se abre un modal de aviso (*Confirmar cancelación con anticipo* o *Esta cita tiene un anticipo registrado*) mostrando el **monto exacto del anticipo** y recordando gestionar la **devolución** o conservar el **saldo a favor** directamente en **SoftCreate POS** (*Sistema_Ventas*), con botones *Volver* y *Sí, cancelar cita* / *Sí, marcar No asistió*.
  - **SI LA CITA NO TIENE ANTICIPO:** se ejecuta de inmediato sin modal de confirmación (y *No asistió* suma al contador de inasistencias de la clienta).
• *Estado del WhatsApp de confirmación:* abajo aparece el acuse (*aceptó*, *entregado*, *leído*, *falló*). Solo si falló sin `meta_message_id` y la cita sigue futura en el mismo horario, aparece *Reintentar confirmación*.$pas$,
  $jb$[{"campo":"Valor del anticipo / Método / Referencia (Anticipo)","tipo":"número / select / texto","obligatorio":false,"valor_defecto":"Nequi","nota":"Registra el anticipo informativo en la agenda y calcula el saldo restante."},{"campo":"Nueva fecha / Nueva hora de inicio / Motivo (Reprogramar)","tipo":"date / select / select","obligatorio":true,"valor_defecto":"Clienta pidió cambiar de hora","nota":"Notifica a especialistas por WhatsApp."}]$jb$::jsonb,
  $tr$• ⚠️ *'Cancelar cita' y 'No asistió' solo piden confirmación si la cita tiene anticipo:* Si la cita NO tiene anticipo se cancela al instante; si SÍ tiene anticipo abre la alerta con el monto para recordarte gestionarlo en *SoftCreate POS* (*Vender → Anticipos*).
• *Cancelar en SoftBook NO devuelve dinero automáticamente en el POS:* En SoftBook el anticipo es informativo para la agenda; si la clienta pide reembolso ve a *SoftCreate POS → Vender → Anticipos → Devolver anticipo*, y si lo deja para otra cita no registres devolución para mantener su saldo a favor.
• *No me deja cambiar de especialista al editar cita:* Hay 2 razones: (1) la cita tiene un *Relevo* activo (debes pulsar primero *Quitar relevo* en el detalle), o (2) esa especialista ya tiene su comisión marcada como *Pagada*.
• *Error de cruce al agregar más servicios (`EXTEND_SERVICES_CONFLICT`):* La nueva duración choca con otra cita o con el almuerzo fijado; en el aviso amarillo puedes pulsar *Mantener horario actual* si quieres agregar el servicio sin alargar el bloque.
• *Al reprogramar desde la app:* Se avisa a las especialistas por WhatsApp, pero el acuse de confirmación inicial queda con la nota *'Este envío corresponde al horario anterior'*.$tr$,
  $faq$• *¿Cómo cobro y finalizo la cita cuando termina?* Desde el mismo *Detalle de la cita*, haz clic en el botón principal *Completar y cobrar* abajo a la derecha.$faq$,
  NULL,
  NULL,
  9,
  TRUE,
  NOW()
)
ON CONFLICT (slug) DO UPDATE SET
  sistema = EXCLUDED.sistema,
  modulo = EXCLUDED.modulo,
  ruta_app = EXCLUDED.ruta_app,
  titulo = EXCLUDED.titulo,
  resumen = EXCLUDED.resumen,
  keywords = EXCLUDED.keywords,
  prerrequisitos = EXCLUDED.prerrequisitos,
  preguntas_diagnosticas = EXCLUDED.preguntas_diagnosticas,
  pasos_detallados = EXCLUDED.pasos_detallados,
  campos_formulario = EXCLUDED.campos_formulario,
  trampas_y_errores = EXCLUDED.trampas_y_errores,
  preguntas_frecuentes = EXCLUDED.preguntas_frecuentes,
  captura_guia_url = COALESCE(EXCLUDED.captura_guia_url, public.veronica_conocimiento_sistema.captura_guia_url),
  captura_guia_caption = COALESCE(EXCLUDED.captura_guia_caption, public.veronica_conocimiento_sistema.captura_guia_caption),
  prioridad = EXCLUDED.prioridad,
  activo = TRUE,
  updated_at = NOW();

INSERT INTO public.veronica_conocimiento_sistema (
  slug, sistema, modulo, ruta_app, titulo, resumen, keywords,
  prerrequisitos, preguntas_diagnosticas, pasos_detallados,
  campos_formulario, trampas_y_errores, preguntas_frecuentes,
  captura_guia_url, captura_guia_caption, prioridad, activo, updated_at
) VALUES (
  $s$softbook-finalizar-cobrar-cita$s$,
  $sys$SoftBook$sys$,
  $mod$Agenda - Completar Cita y Registrar Pago$mod$,
  $rt$/$rt$,
  $tit$Cómo completar una cita y registrar el pago final (Finalizar y cobrar)$tit$,
  $res$Modal 'Completar cita y registrar pago' (`FinalizeModal`): muestra Anticipo previo y Saldo pendiente, estados Pagado completo, Anticipo / Pago parcial, Pendiente o Cortesía/Pauta, 8 métodos de pago, comprobante Nequi y acceso directo a agregar procedimientos extra.$res$,
  ARRAY[$kw$completar cita$kw$, $kw$finalizar cita$kw$, $kw$cobrar cita$kw$, $kw$pagar cita$kw$, $kw$registrar pago$kw$, $kw$pagado completo$kw$, $kw$anticipo pago parcial$kw$, $kw$abonado$kw$, $kw$cortesia$kw$, $kw$pauta$kw$, $kw$comprobante nequi$kw$]::text[],
  $pre$Abrir el detalle de una cita activa en Agenda (rol distinto a Especialista).$pre$,
  $diag$¿La clienta pagó completo, dejó solo un anticipo/pago parcial, quedó pendiente o fue cortesía? ¿Agregó algún procedimiento extra durante la cita?$diag$,
  $pas$1. Haz clic sobre la cita en la Agenda → clic en el botón principal *Completar y cobrar* abajo a la derecha.
2. Arriba verás el resumen del procedimiento (y si ya tenía anticipo previo, aparece en verde *Anticipo previo: $X · Saldo pendiente: $Y*). Si la clienta se hizo algo adicional al final, toca el enlace *¿Se agregó otro procedimiento? Editar* para añadirlo antes de cobrar y volver automáticamente aquí.
3. Configura el pago:
   • *Estado del pago:* elige *Pagado completo* (por defecto), *Anticipo / Pago parcial* (te muestra *Monto total de anticipo (COP)*), *Pendiente* o *Cortesía / Pauta*.
   • *Forma de pago:* elige entre *Nequi*, *Efectivo*, *Crédito*, *Transferencia*, *Daviplata*, *Tarjeta*, *Descuento* o *Pauta*.
   • *(Opcional)* Escribe *Comprobante o referencia Nequi* y *Nota final*.
4. Haz clic en *Confirmar finalización*. La cita pasa a *Completada* (morado) y se actualiza el Resumen de caja y Comisiones.$pas$,
  $jb$[{"campo":"Estado del pago","tipo":"select","obligatorio":true,"valor_defecto":"Pagado completo","nota":"Pagado completo, Anticipo / Pago parcial, Pendiente, Cortesía / Pauta."},{"campo":"Forma de pago","tipo":"select","obligatorio":true,"valor_defecto":"Método de la cita o Nequi","nota":"8 métodos disponibles."},{"campo":"Monto total de anticipo (solo si Estado = Anticipo / Pago parcial)","tipo":"número","obligatorio":false,"valor_defecto":"Anticipo previo","nota":"¡Escribir el valor total recibido; si queda vacío guarda $0!"},{"campo":"Comprobante o referencia Nequi / Nota final","tipo":"textos","obligatorio":false,"valor_defecto":"","nota":"Opcionales."}]$jb$::jsonb,
  $tr$• *Dejar vacío 'Monto total de anticipo' cuando eliges 'Anticipo / Pago parcial':* El modal no bloquea el envío y guardaría `$0` recibido. Escribe siempre el monto real recibido.$tr$,
  $faq$• *¿Si ya tenía un anticipo previo y ahora paga el saldo restante, qué debo elegir?* Deja *Estado del pago* en *Pagado completo* — el sistema registra automáticamente el total pagado completo.$faq$,
  NULL,
  NULL,
  8,
  TRUE,
  NOW()
)
ON CONFLICT (slug) DO UPDATE SET
  sistema = EXCLUDED.sistema,
  modulo = EXCLUDED.modulo,
  ruta_app = EXCLUDED.ruta_app,
  titulo = EXCLUDED.titulo,
  resumen = EXCLUDED.resumen,
  keywords = EXCLUDED.keywords,
  prerrequisitos = EXCLUDED.prerrequisitos,
  preguntas_diagnosticas = EXCLUDED.preguntas_diagnosticas,
  pasos_detallados = EXCLUDED.pasos_detallados,
  campos_formulario = EXCLUDED.campos_formulario,
  trampas_y_errores = EXCLUDED.trampas_y_errores,
  preguntas_frecuentes = EXCLUDED.preguntas_frecuentes,
  captura_guia_url = COALESCE(EXCLUDED.captura_guia_url, public.veronica_conocimiento_sistema.captura_guia_url),
  captura_guia_caption = COALESCE(EXCLUDED.captura_guia_caption, public.veronica_conocimiento_sistema.captura_guia_caption),
  prioridad = EXCLUDED.prioridad,
  activo = TRUE,
  updated_at = NOW();

INSERT INTO public.veronica_conocimiento_sistema (
  slug, sistema, modulo, ruta_app, titulo, resumen, keywords,
  prerrequisitos, preguntas_diagnosticas, pasos_detallados,
  campos_formulario, trampas_y_errores, preguntas_frecuentes,
  captura_guia_url, captura_guia_caption, prioridad, activo, updated_at
) VALUES (
  $s$softbook-relevo-entregar-cita$s$,
  $sys$SoftBook$sys$,
  $mod$Agenda - Relevo / Entregar Procedimiento$mod$,
  $rt$/$rt$,
  $tit$Cómo hacer un Relevo (entregar el tramo final de una cita a otra especialista) y cómo quitarlo$tit$,
  $res$Modal 'Relevo / Entregar procedimiento' (`HandoffModal`): libera a la primera especialista desde una hora exacta y asigna el tramo final a otra (con opción de empalme/superposición y comisiones separadas).$res$,
  ARRAY[$kw$relevo$kw$, $kw$entregar procedimiento$kw$, $kw$pasar clienta$kw$, $kw$terminar procedimiento$kw$, $kw$empalme$kw$, $kw$superposicion$kw$, $kw$quitar relevo$kw$, $kw$dividir comision$kw$]::text[],
  $pre$1) Tener al menos **2 especialistas activas**.
2) Que la cita dure al menos **30 minutos**.
3) Rol distinto a Especialista.$pre$,
  $diag$¿Ya tienes abierta la cita en *Detalle de la cita*? ¿Quién entrega, quién termina y desde qué hora?$diag$,
  $pas$REGISTRAR UN RELEVO:
1. Haz clic sobre la cita en la Agenda → haz clic en el botón *Relevo / Entregar* (ícono de flechas cruzadas).
2. Elige *Quién entrega* y *Quién recibe / termina*.
3. En *¿Desde qué hora toma el relevo?*, selecciona la hora (en pasos de 15 minutos).
4. Revisa la casilla *Permitir empalme / superposición* (viene marcada por defecto para permitir que quien recibe termine la cita aunque tenga otra en su columna).
5. *(Opcional)* Ajusta *Comisión* de quien entrega y de quien recibe (acepta formato `35+2`) y escribe *Nota del relevo*.
6. Haz clic en *Confirmar relevo*. La primera especialista queda libre desde esa hora y el tramo final aparece en la columna de quien recibe con etiqueta `Relevo ·`.

QUITAR UN RELEVO:
• Abre *Detalle de la cita* → en la tarjeta *Especialistas, tramos y comisión*, haz clic en *Quitar relevo* en la fila de la especialista que recibió.$pas$,
  $jb$[{"campo":"Quién entrega / Quién recibe","tipo":"selects","obligatorio":true,"valor_defecto":"Asignada / 1ra disponible","nota":"Requiere >= 2 especialistas activas."},{"campo":"¿Desde qué hora toma el relevo?","tipo":"select (cada 15 min)","obligatorio":true,"valor_defecto":"1 hora antes del fin","nota":"Libera a la primera desde esa hora."},{"campo":"Permitir empalme / superposición","tipo":"checkbox","obligatorio":false,"valor_defecto":"Marcado (ON)","nota":"Si se desmarca, bloquea el relevo si quien recibe ya tiene cita."},{"campo":"Comisión entrega / recibe / Nota","tipo":"textos","obligatorio":false,"valor_defecto":"Comisión actual / $0","nota":"Admite formato 35+2."}]$jb$::jsonb,
  $tr$• *No aparece el botón 'Relevo / Entregar':* Solo aparece cuando hay al menos 2 trabajadoras en el salón y la cita no está cerrada.
• *'Esta cita es muy corta':* No se puede hacer relevo en citas de menos de 30 minutos.
• *Mientras hay un relevo activo no puedes cambiar de especialista desde Editar cita:* Debes pulsar primero *Quitar relevo*.$tr$,
  $faq$• *¿Cómo se ven las comisiones de un relevo?* Cada especialista ve su propia línea y valor en *Servicios y Equipo → Comisiones* (la de quien recibe sale con etiqueta *Relevo*).$faq$,
  NULL,
  NULL,
  7,
  TRUE,
  NOW()
)
ON CONFLICT (slug) DO UPDATE SET
  sistema = EXCLUDED.sistema,
  modulo = EXCLUDED.modulo,
  ruta_app = EXCLUDED.ruta_app,
  titulo = EXCLUDED.titulo,
  resumen = EXCLUDED.resumen,
  keywords = EXCLUDED.keywords,
  prerrequisitos = EXCLUDED.prerrequisitos,
  preguntas_diagnosticas = EXCLUDED.preguntas_diagnosticas,
  pasos_detallados = EXCLUDED.pasos_detallados,
  campos_formulario = EXCLUDED.campos_formulario,
  trampas_y_errores = EXCLUDED.trampas_y_errores,
  preguntas_frecuentes = EXCLUDED.preguntas_frecuentes,
  captura_guia_url = COALESCE(EXCLUDED.captura_guia_url, public.veronica_conocimiento_sistema.captura_guia_url),
  captura_guia_caption = COALESCE(EXCLUDED.captura_guia_caption, public.veronica_conocimiento_sistema.captura_guia_caption),
  prioridad = EXCLUDED.prioridad,
  activo = TRUE,
  updated_at = NOW();

INSERT INTO public.veronica_conocimiento_sistema (
  slug, sistema, modulo, ruta_app, titulo, resumen, keywords,
  prerrequisitos, preguntas_diagnosticas, pasos_detallados,
  campos_formulario, trampas_y_errores, preguntas_frecuentes,
  captura_guia_url, captura_guia_caption, prioridad, activo, updated_at
) VALUES (
  $s$softbook-almuerzos-dias-libres$s$,
  $sys$SoftBook$sys$,
  $mod$Agenda y Equipo - Almuerzo Dinámico y Días Libres / Medio Día$mod$,
  $rt$/$rt$,
  $tit$Cómo gestionar el almuerzo de una especialista y registrar días libres, medio día o bloqueos de horas$tit$,
  $res$Uso de LunchModal (fijar hora, liberar hoy, volver a dinámico) y TimeOffModal (Día libre completo, Medio día/Parcial con atajos, Bloquear unas horas y detección de conflictos con citas ya agendadas).$res$,
  ARRAY[$kw$almuerzo$kw$, $kw$hora almuerzo$kw$, $kw$liberar almuerzo$kw$, $kw$almuerzo dinamico$kw$, $kw$dia libre$kw$, $kw$medio dia$kw$, $kw$bloquear horas$kw$, $kw$ausencia$kw$, $kw$permiso$kw$, $kw$vacaciones$kw$, $kw$no trabaja$kw$, $kw$quitar dia libre$kw$]::text[],
  $pre$Rol *Propietaria*, *Administradora* o *Recepción* (o la propia especialista escribiéndole a Sofía por WhatsApp).$pre$,
  $diag$¿Quieres ajustar la hora de almuerzo de hoy o registrar un día libre / medio día / bloqueo de unas horas para una especialista?$diag$,
  $pas$A) GESTIONAR ALMUERZO DE HOY (`LunchModal`):
1. En la *Agenda* (vista *Día*), en el encabezado de la columna de la especialista, haz clic en el ícono de *cubiertos* (`🍽️`) o haz clic sobre el bloque amarillo de almuerzo.
2. Opciones disponibles:
   • *Fijar hora exacta:* elige *Hora de inicio del almuerzo* (10am–6pm cada 15 min), *Duración* (30m a 1h 30m), nota opcional y haz clic en *Fijar esta hora*.
   • *Liberar espacio hoy:* haz clic en *Liberar hoy (ya comió / tiempo de pose)* para abrir ese hueco en la agenda.
   • *Volver a dinámico:* haz clic en *Volver a dinámico* (el almuerzo nunca corta citas largas; se corre solo al terminar).

B) REGISTRAR DÍA LIBRE, MEDIO DÍA O BLOQUEO DE HORAS (`TimeOffModal`):
1. Puedes abrirlo desde *Agenda* (ícono de *calendario tachado* en el encabezado de la especialista) O desde *Servicios y Equipo → Trabajadoras* → botón *Días libres*.
2. Elige la *Fecha* y el *Tipo de novedad*:
   • *Día libre completo:* no atiende en todo el día (también bloquea valoraciones capilares).
   • *Medio día / Parcial:* solo atiende en un horario; trae 3 botones rápidos (*Solo mañana 8am–1pm*, *Solo tarde 1pm–6pm*, *Hasta las 2pm*) o elige *Disponible desde* y *Disponible hasta*.
   • *Bloquear unas horas:* para una cita médica o diligencia; elige *Bloqueado desde* y *Bloqueado hasta*.
3. *(Opcional)* Escribe el *Motivo* y haz clic en *Guardar bloqueo*.
4. *Para quitar un día libre ya guardado:* en la parte inferior del mismo modal (*Próximos días libres y horarios parciales*), haz clic en el *basurero* (`🗑️`) de esa fecha.$pas$,
  $jb$[{"campo":"Hora de inicio / Duración / Nota (Almuerzo)","tipo":"selects + texto","obligatorio":false,"valor_defecto":"12:00 / 60 min","nota":"Modo dinámico se configura por defecto en el perfil de la trabajadora."},{"campo":"Fecha / Tipo de novedad (Días libres)","tipo":"date + 3 tarjetas","obligatorio":true,"valor_defecto":"Hoy / Día libre completo","nota":"En parcial o bloqueado, hora fin debe ser mayor a hora inicio."}]$jb$::jsonb,
  $tr$• *Si ya había citas agendadas ese día libre:* El bloqueo SÍ se guarda, pero las citas existentes **NO se cancelan solas** — sale una alerta amarilla listando las citas en conflicto para que recepción las reprograme o reasigne.
• *Almuerzo fijado manualmente bloquea citas:* Si fijas manualmente el almuerzo, el sistema no dejará agendar ni extender citas sobre esa hora.$tr$,
  $faq$• *¿Las estilistas pueden reportar su propio día libre sin entrar al sistema?* Sí, le pueden escribir directo a Sofía por WhatsApp (ej. 'el viernes tengo día libre' o 'mañana solo trabajo en la mañana') y queda marcado con la etiqueta `WhatsApp`.$faq$,
  NULL,
  NULL,
  7,
  TRUE,
  NOW()
)
ON CONFLICT (slug) DO UPDATE SET
  sistema = EXCLUDED.sistema,
  modulo = EXCLUDED.modulo,
  ruta_app = EXCLUDED.ruta_app,
  titulo = EXCLUDED.titulo,
  resumen = EXCLUDED.resumen,
  keywords = EXCLUDED.keywords,
  prerrequisitos = EXCLUDED.prerrequisitos,
  preguntas_diagnosticas = EXCLUDED.preguntas_diagnosticas,
  pasos_detallados = EXCLUDED.pasos_detallados,
  campos_formulario = EXCLUDED.campos_formulario,
  trampas_y_errores = EXCLUDED.trampas_y_errores,
  preguntas_frecuentes = EXCLUDED.preguntas_frecuentes,
  captura_guia_url = COALESCE(EXCLUDED.captura_guia_url, public.veronica_conocimiento_sistema.captura_guia_url),
  captura_guia_caption = COALESCE(EXCLUDED.captura_guia_caption, public.veronica_conocimiento_sistema.captura_guia_caption),
  prioridad = EXCLUDED.prioridad,
  activo = TRUE,
  updated_at = NOW();

INSERT INTO public.veronica_conocimiento_sistema (
  slug, sistema, modulo, ruta_app, titulo, resumen, keywords,
  prerrequisitos, preguntas_diagnosticas, pasos_detallados,
  campos_formulario, trampas_y_errores, preguntas_frecuentes,
  captura_guia_url, captura_guia_caption, prioridad, activo, updated_at
) VALUES (
  $s$softbook-lista-espera-reconfirmacion$s$,
  $sys$SoftBook$sys$,
  $mod$Agenda - Lista de Espera y Reconfirmación 24h$mod$,
  $rt$/$rt$,
  $tit$Cómo usar la Lista de Espera, agendar un cupo liberado y usar el panel Reconfirmar mañana$tit$,
  $res$Gestión de lista de espera (`WaitlistModal`, `WaitlistConvertModal`, banner 'Cupo liberado') y panel 'Reconfirmación 24h — Citas de mañana' desde la barra lateral de Agenda.$res$,
  ARRAY[$kw$lista de espera$kw$, $kw$cupo liberado$kw$, $kw$reconfirmar$kw$, $kw$reconfirmacion$kw$, $kw$citas de manana$kw$, $kw$espera$kw$, $kw$anotar cliente$kw$, $kw$cancelaron cupo$kw$]::text[],
  $pre$Rol *Propietaria*, *Administradora* o *Recepción*.$pre$,
  $diag$¿Quieres anotar a una clienta en lista de espera, agendar un cupo que se liberó o revisar las reconfirmaciones de mañana?$diag$,
  $pas$A) LISTA DE ESPERA:
1. En la barra lateral izquierda de *Agenda*, abajo en *Herramientas*, haz clic en *Lista de espera*.
2. Para anotar a alguien: cambia a la pestaña *+ Anotar cliente* → elige clienta (o *+ Crear cliente rápido*), elige *Servicio* (obligatorio), *Fecha deseada* (obligatorio), *Franja preferida* (*Cualquier hora*, *Mañana*, *Tarde*), *Trabajadora (opcional)* y *Nota* → *Guardar en lista de espera*.
3. Cuando se cancele una cita compatible, aparecerá arriba de la Agenda el banner *Cupo liberado · Lista de espera* (o puedes entrar a la pestaña *En espera*) con:
   • *WhatsApp:* abre chat directo con el mensaje listo avisando del cupo.
   • *Agendar / Agendar cupo:* abre los horarios libres reales de ese día → elige la hora → *Confirmar y agendar*.
   • *X:* quitar de lista de espera.

B) PANEL RECONFIRMAR MAÑANA (24h):
1. Si hay citas de mañana pendientes, haz clic en la tarjeta *Mañana 24h*, en la campana superior o en *Reconfirmar mañana* en *Herramientas*.
2. Verás el estado del recordatorio automático (*Recordatorio entregado*, *enviado*, *falló*, *pendiente*), botón verde *Abrir WhatsApp* y botón *Confirmar* (marca confirmada y avisa a la especialista).$pas$,
  $jb$[{"campo":"Cliente / Servicio / Fecha deseada (Lista de espera)","tipo":"selects + date","obligatorio":true,"valor_defecto":"Hoy","nota":"Todos obligatorios."},{"campo":"Franja preferida / Trabajadora / Nota","tipo":"selects + texto","obligatorio":false,"valor_defecto":"Cualquier hora / Cualquiera","nota":"Opcionales."}]$jb$::jsonb,
  $tr$• *'No me aparece el botón Reconfirmar mañana':* Solo se muestra cuando existen citas programadas para mañana que aún están en estado *Agendada* (sin confirmar).$tr$,
  $faq$• *¿Si le doy clic a WhatsApp desde lista de espera se agenda sola?* No, eso solo abre WhatsApp con el mensaje listo y la marca contactada; cuando la clienta acepte, dale clic a *Agendar*.$faq$,
  NULL,
  NULL,
  6,
  TRUE,
  NOW()
)
ON CONFLICT (slug) DO UPDATE SET
  sistema = EXCLUDED.sistema,
  modulo = EXCLUDED.modulo,
  ruta_app = EXCLUDED.ruta_app,
  titulo = EXCLUDED.titulo,
  resumen = EXCLUDED.resumen,
  keywords = EXCLUDED.keywords,
  prerrequisitos = EXCLUDED.prerrequisitos,
  preguntas_diagnosticas = EXCLUDED.preguntas_diagnosticas,
  pasos_detallados = EXCLUDED.pasos_detallados,
  campos_formulario = EXCLUDED.campos_formulario,
  trampas_y_errores = EXCLUDED.trampas_y_errores,
  preguntas_frecuentes = EXCLUDED.preguntas_frecuentes,
  captura_guia_url = COALESCE(EXCLUDED.captura_guia_url, public.veronica_conocimiento_sistema.captura_guia_url),
  captura_guia_caption = COALESCE(EXCLUDED.captura_guia_caption, public.veronica_conocimiento_sistema.captura_guia_caption),
  prioridad = EXCLUDED.prioridad,
  activo = TRUE,
  updated_at = NOW();

INSERT INTO public.veronica_conocimiento_sistema (
  slug, sistema, modulo, ruta_app, titulo, resumen, keywords,
  prerrequisitos, preguntas_diagnosticas, pasos_detallados,
  campos_formulario, trampas_y_errores, preguntas_frecuentes,
  captura_guia_url, captura_guia_caption, prioridad, activo, updated_at
) VALUES (
  $s$softbook-excel-csv$s$,
  $sys$SoftBook$sys$,
  $mod$Agenda - Importar y Exportar Excel / CSV$mod$,
  $rt$/$rt$,
  $tit$Cómo exportar citas a Excel (.xlsx) o CSV e importar una planilla a SoftBook$tit$,
  $res$Modal 'Excel y CSV' desde la barra lateral de Agenda ('Importar / Exportar Excel'): exportación de las citas visibles en 12 columnas e importación con validación de encabezados, duplicados y conflictos.$res$,
  ARRAY[$kw$excel$kw$, $kw$csv$kw$, $kw$exportar$kw$, $kw$importar$kw$, $kw$descargar agenda$kw$, $kw$planilla$kw$, $kw$subir excel$kw$, $kw$hoja de calculo$kw$, $kw$duplicadas$kw$]::text[],
  $pre$Para importar, los servicios y trabajadoras nombrados en el archivo ya deben existir activos en *Servicios y Equipo*.$pre$,
  $diag$¿Quieres descargar/exportar tus citas a Excel o subir una planilla existente a SoftBook?$diag$,
  $pas$1. En la barra lateral izquierda de *Agenda*, abajo en *Herramientas*, haz clic en *Importar / Exportar Excel*.
2. *Exportar citas* (pestaña 1): descarga las citas actualmente cargadas en tu vista de Agenda en `.xlsx` (`softbook-citas.xlsx`) o `.csv` con 12 columnas: *Fecha, Hora, Cliente, Teléfono, Servicios, Trabajadoras, Estado, Pago, Método de pago, Valor, Comisión, Notas*.
3. *Importar CSV / Excel* (pestaña 2):
   • Sube tu archivo `.xlsx` o `.csv` (acepta encabezados flexibles como *Fecha, Hora, Clienta/Cliente, Teléfono/WhatsApp, Servicio/Procedimiento, Comisionista/Trabajadora, Forma de pago, Notas*).
   • Revisa el resumen de vista previa: *Válidas*, *Duplicadas* y *Con error* (pasa el cursor por el error para ver detalle: fecha/hora inválida, falta cliente, servicio o trabajadora no encontrada).
   • Confirma la importación; las filas que choquen con horarios ya ocupados se omiten automáticamente y el aviso final te dice cuántas entraron.$pas$,
  $jb$[{"campo":"Archivo .xlsx o .csv","tipo":"file","obligatorio":true,"valor_defecto":"","nota":"Debe tener al menos 1 fila de encabezado y 1 fila de datos."}]$jb$::jsonb,
  $tr$• *'Me salen filas Con error: Servicio no encontrado o Trabajadora no encontrada':* El texto de la columna debe coincidir con el nombre de un servicio/trabajadora **activa** en *Servicios y Equipo*.
• *'Botón de exportar deshabilitado':* No hay citas visibles en el rango/filtro actual de tu Agenda.$tr$,
  $faq$• *¿Qué formato de fecha y hora acepta al importar?* Fechas `YYYY-MM-DD`, `DD/MM/YYYY` o `15-ene`, y horas en formato 24h (`14:30`) o 12h (`2:30 p.m.`).$faq$,
  NULL,
  NULL,
  5,
  TRUE,
  NOW()
)
ON CONFLICT (slug) DO UPDATE SET
  sistema = EXCLUDED.sistema,
  modulo = EXCLUDED.modulo,
  ruta_app = EXCLUDED.ruta_app,
  titulo = EXCLUDED.titulo,
  resumen = EXCLUDED.resumen,
  keywords = EXCLUDED.keywords,
  prerrequisitos = EXCLUDED.prerrequisitos,
  preguntas_diagnosticas = EXCLUDED.preguntas_diagnosticas,
  pasos_detallados = EXCLUDED.pasos_detallados,
  campos_formulario = EXCLUDED.campos_formulario,
  trampas_y_errores = EXCLUDED.trampas_y_errores,
  preguntas_frecuentes = EXCLUDED.preguntas_frecuentes,
  captura_guia_url = COALESCE(EXCLUDED.captura_guia_url, public.veronica_conocimiento_sistema.captura_guia_url),
  captura_guia_caption = COALESCE(EXCLUDED.captura_guia_caption, public.veronica_conocimiento_sistema.captura_guia_caption),
  prioridad = EXCLUDED.prioridad,
  activo = TRUE,
  updated_at = NOW();

INSERT INTO public.veronica_conocimiento_sistema (
  slug, sistema, modulo, ruta_app, titulo, resumen, keywords,
  prerrequisitos, preguntas_diagnosticas, pasos_detallados,
  campos_formulario, trampas_y_errores, preguntas_frecuentes,
  captura_guia_url, captura_guia_caption, prioridad, activo, updated_at
) VALUES (
  $s$softbook-clientas$s$,
  $sys$SoftBook$sys$,
  $mod$Clientas$mod$,
  $rt$/clientes$rt$,
  $tit$Cómo crear, buscar, editar Clientas y ver su historial de citas e inasistencias$tit$,
  $res$Directorio en `/clientes` (título 'Clientes'): búsqueda por nombre/celular/notas, paginación de 25 en 25, creación/edición con autorización de WhatsApp y modal Historial con últimas 40 citas.$res$,
  ARRAY[$kw$clientas$kw$, $kw$clientes softbook$kw$, $kw$nueva clienta$kw$, $kw$editar clienta$kw$, $kw$historial clienta$kw$, $kw$inasistencias$kw$, $kw$no show$kw$, $kw$autorizar whatsapp$kw$, $kw$consentimiento$kw$]::text[],
  $pre$Para crear o editar se requiere rol *Propietaria*, *Administradora* o *Recepción* (las *Especialistas* solo ven lista e *Historial*).$pre$,
  $diag$¿Quieres registrar una clienta nueva, editar su teléfono/autorización de WhatsApp o revisar su historial de visitas?$diag$,
  $pas$1. Haz clic en *Clientas* (`/clientes`) en el menú superior/inferior.
2. *Buscar:* escribe en *Buscar por nombre, celular o nota...* (usa *Anterior* / *Siguiente* si hay más de 25).
3. *Crear clienta:* clic en *Nuevo cliente* arriba a la derecha → llena:
   • *Nombre completo* (OBLIGATORIO)
   • *Celular (WhatsApp)* (opcional, se normaliza a `+57...`)
   • *Correo (opcional)* y *Notas y preferencias* (alergias, ficha técnica)
   • Switch *Autoriza recordatorios por WhatsApp* (viene encendido por defecto)
   → clic en *Guardar*.
4. *Editar:* clic en el ícono de *lápiz* (`✏️`) en la fila de la clienta.
5. *Ver historial:* clic en el botón *Historial* → muestra teléfono, notas, total de inasistencias (*no_show*) y las últimas 40 citas con estado y valor.$pas$,
  $jb$[{"campo":"Nombre completo","tipo":"texto","obligatorio":true,"valor_defecto":"","nota":"Obligatorio."},{"campo":"Celular (WhatsApp)","tipo":"tel","obligatorio":false,"valor_defecto":"","nota":"Único por negocio; se guarda en formato +57."},{"campo":"Correo (opcional) / Notas y preferencias","tipo":"email / textarea","obligatorio":false,"valor_defecto":"","nota":"Opcionales."},{"campo":"Autoriza recordatorios por WhatsApp","tipo":"switch","obligatorio":false,"valor_defecto":"ON (true)","nota":"Si se apaga, Sofía/recordatorios no le enviarán avisos automáticos."}]$jb$::jsonb,
  $tr$• *'No me llega recordatorio a esta clienta':* Abre *Editar cliente* y verifica que tenga *Celular (WhatsApp)* válido y que el switch *Autoriza recordatorios por WhatsApp* esté encendido (etiqueta verde `WhatsApp OK`).
• *Número duplicado:* No pueden existir dos clientas activas con el mismo celular en el mismo salón.$tr$,
  $faq$• *¿Qué significa la etiqueta roja 'X inasistencia(s)'?* Es el conteo automático de cuántas veces se marcó *No asistió* en sus citas.$faq$,
  NULL,
  NULL,
  7,
  TRUE,
  NOW()
)
ON CONFLICT (slug) DO UPDATE SET
  sistema = EXCLUDED.sistema,
  modulo = EXCLUDED.modulo,
  ruta_app = EXCLUDED.ruta_app,
  titulo = EXCLUDED.titulo,
  resumen = EXCLUDED.resumen,
  keywords = EXCLUDED.keywords,
  prerrequisitos = EXCLUDED.prerrequisitos,
  preguntas_diagnosticas = EXCLUDED.preguntas_diagnosticas,
  pasos_detallados = EXCLUDED.pasos_detallados,
  campos_formulario = EXCLUDED.campos_formulario,
  trampas_y_errores = EXCLUDED.trampas_y_errores,
  preguntas_frecuentes = EXCLUDED.preguntas_frecuentes,
  captura_guia_url = COALESCE(EXCLUDED.captura_guia_url, public.veronica_conocimiento_sistema.captura_guia_url),
  captura_guia_caption = COALESCE(EXCLUDED.captura_guia_caption, public.veronica_conocimiento_sistema.captura_guia_caption),
  prioridad = EXCLUDED.prioridad,
  activo = TRUE,
  updated_at = NOW();

INSERT INTO public.veronica_conocimiento_sistema (
  slug, sistema, modulo, ruta_app, titulo, resumen, keywords,
  prerrequisitos, preguntas_diagnosticas, pasos_detallados,
  campos_formulario, trampas_y_errores, preguntas_frecuentes,
  captura_guia_url, captura_guia_caption, prioridad, activo, updated_at
) VALUES (
  $s$softbook-servicios-equipo$s$,
  $sys$SoftBook$sys$,
  $mod$Servicios y Equipo$mod$,
  $rt$/equipo$rt$,
  $tit$Cómo crear categorías, procedimientos (servicios) y trabajadoras (especialistas) en SoftBook$tit$,
  $res$Gestión en `/equipo` pestañas 'Servicios' y 'Trabajadoras': categorías personalizadas, duración y tiempo extra, 1 o 2 especialistas requeridas, celular WhatsApp de estilistas, color, especialidades y almuerzo dinámico.$res$,
  ARRAY[$kw$servicios$kw$, $kw$procedimientos$kw$, $kw$crear servicio$kw$, $kw$nuevo servicio$kw$, $kw$categorias softbook$kw$, $kw$trabajadoras$kw$, $kw$estilistas$kw$, $kw$especialistas$kw$, $kw$nueva trabajadora$kw$, $kw$desactivar trabajadora$kw$, $kw$almuerzo dinamico$kw$, $kw$2 especialistas$kw$, $kw$equipo$kw$]::text[],
  $pre$Solo *Propietaria* y *Administradora* pueden crear/editar servicios, categorías y trabajadoras.$pre$,
  $diag$¿Quieres crear una categoría, un servicio/procedimiento nuevo o registrar/editar una trabajadora?$diag$,
  $pas$A) CREAR CATEGORÍAS Y SERVICIOS (*Servicios y Equipo* → pestaña *Servicios*):
1. Arriba en *Categorías de tu negocio*, escribe el nombre en *Nueva categoría...* y pulsa *Crear* (para borrarla toca la `×` en su etiqueta).
2. Haz clic en *Nuevo servicio* (`+`) arriba a la derecha → llena:
   • *Nombre del procedimiento* (OBLIGATORIO)
   • *Categoría* (OBLIGATORIO — puedes elegir una existente o escribir una nueva en el campo de abajo y darle *+ Crear*; incluso si no pulsas + Crear, al guardar se crea sola)
   • *Precio* (OBLIGATORIO)
   • *Tiempo de ejecución* (OBLIGATORIO, de 15 min a 12 h; por defecto 2 horas)
   • *Tiempo extra por defecto (opcional)* (0 min a 2 h)
   • *Especialistas requeridas* (`1 especialista` o `2 especialistas simultáneas`)
   • Switch *Procedimiento activo* (ON por defecto)
   → clic en *Guardar*.

B) CREAR O EDITAR TRABAJADORAS (*Servicios y Equipo* → pestaña *Trabajadoras*):
1. Haz clic en *Nueva trabajadora* (`+`) arriba a la derecha → llena:
   • *Nombre* (OBLIGATORIO)
   • *Celular WhatsApp (avisos de citas)* (opcional, pero **indispensable** para que Sofía le pida aprobación de citas y ella consulte su agenda/comisiones por WhatsApp!)
   • *Color en el calendario* (6 colores)
   • *Especialidades* (toca las categorías o crea una nueva con *+ Agregar*)
   • *Almuerzo dinámico* (switch ON/OFF, *Duración*, *Ventana desde* y *Ventana hasta*, por defecto 60 min de 12:00 a 15:00)
   • Switch *Trabajadora activa* (ON por defecto)
   → clic en *Guardar*.
2. Desde cada fila de trabajadora también puedes ir directo a *Perfil y comisiones* o *Días libres*.$pas$,
  $jb$[{"campo":"Nombre / Categoría / Precio / Tiempo de ejecución (Servicio)","tipo":"texto / select / número / select","obligatorio":true,"valor_defecto":"120 min","nota":"Todos obligatorios."},{"campo":"Tiempo extra / Especialistas requeridas / Activo (Servicio)","tipo":"selects + switch","obligatorio":false,"valor_defecto":"0 min / 1 / ON","nota":"Opcionales."},{"campo":"Nombre (Trabajadora)","tipo":"texto","obligatorio":true,"valor_defecto":"","nota":"Obligatorio."},{"campo":"Celular WhatsApp (Trabajadora)","tipo":"tel","obligatorio":false,"valor_defecto":"","nota":"Debe ser DISTINTO al número del bot WhatsApp del salón."}]$jb$::jsonb,
  $tr$• *Desactivar una trabajadora con citas activas:* Si apagas *Trabajadora activa* y tenía citas futuras, el sistema te muestra un aviso amarillo indicando cuántas citas quedan activas y mantiene su columna (`Nombre · Inactiva`) visible en Agenda para reasignarlas.
• *Si una trabajadora no tiene celular WhatsApp (o tiene el mismo número del bot):* Sofía NO podrá enviarle solicitudes de aprobación de citas ni avisos.$tr$,
  $faq$• *¿Dónde configuro el horario de entrada/salida de todo el salón?* En *Ajustes* (`/ajustes`) → *Horario de atención*.$faq$,
  NULL,
  NULL,
  8,
  TRUE,
  NOW()
)
ON CONFLICT (slug) DO UPDATE SET
  sistema = EXCLUDED.sistema,
  modulo = EXCLUDED.modulo,
  ruta_app = EXCLUDED.ruta_app,
  titulo = EXCLUDED.titulo,
  resumen = EXCLUDED.resumen,
  keywords = EXCLUDED.keywords,
  prerrequisitos = EXCLUDED.prerrequisitos,
  preguntas_diagnosticas = EXCLUDED.preguntas_diagnosticas,
  pasos_detallados = EXCLUDED.pasos_detallados,
  campos_formulario = EXCLUDED.campos_formulario,
  trampas_y_errores = EXCLUDED.trampas_y_errores,
  preguntas_frecuentes = EXCLUDED.preguntas_frecuentes,
  captura_guia_url = COALESCE(EXCLUDED.captura_guia_url, public.veronica_conocimiento_sistema.captura_guia_url),
  captura_guia_caption = COALESCE(EXCLUDED.captura_guia_caption, public.veronica_conocimiento_sistema.captura_guia_caption),
  prioridad = EXCLUDED.prioridad,
  activo = TRUE,
  updated_at = NOW();

INSERT INTO public.veronica_conocimiento_sistema (
  slug, sistema, modulo, ruta_app, titulo, resumen, keywords,
  prerrequisitos, preguntas_diagnosticas, pasos_detallados,
  campos_formulario, trampas_y_errores, preguntas_frecuentes,
  captura_guia_url, captura_guia_caption, prioridad, activo, updated_at
) VALUES (
  $s$softbook-comisiones$s$,
  $sys$SoftBook$sys$,
  $mod$Servicios y Equipo - Comisiones y Reglas$mod$,
  $rt$/equipo$rt$,
  $tit$Cómo configurar reglas de comisión, revisar comisiones por período/calendario, editar valores (40+2), pagar y enviar por WhatsApp$tit$,
  $res$Pestaña 'Comisiones' en `/equipo`: 8 rangos de tiempo, 4 KPIs, calendario diario de comisiones, liquidación por especialista o individual, edición inline con notación '40+2', resumen por WhatsApp, perfil individual y CRUD de reglas (% o fijo).$res$,
  ARRAY[$kw$comisiones$kw$, $kw$comision$kw$, $kw$regla de comision$kw$, $kw$pagar comision$kw$, $kw$liquidar$kw$, $kw$marcar pagado$kw$, $kw$quincena$kw$, $kw$40+2$kw$, $kw$calendario comisiones$kw$, $kw$perfil comisiones$kw$, $kw$reabrir comision$kw$, $kw$whatsapp comision$kw$]::text[],
  $pre$Tener el módulo *Comisiones* encendido en *Ajustes → Módulos activos*. Solo *Propietaria* y *Administradora* pueden crear/borrar reglas, editar montos o marcar pagado.$pre$,
  $diag$¿Quieres crear una regla automática de comisión (% o valor fijo), liquidar/pagar las comisiones de una especialista o corregir un monto puntual?$diag$,
  $pas$1. Ve a *Servicios y Equipo* (`/equipo`) → pestaña *Comisiones*.
2. *Elegir período:* usa los 8 botones superiores (*Día*, *15 días* [por defecto], *Mes*, *2 meses*, *3 meses*, *N meses*, *Año*, *Personalizado*), las flechas `<`/`>`, *Hoy*, el filtro por especialista y el filtro de estado (*Todos*, *Solo pendientes*, *Solo pagadas*).
3. *Calendario de comisiones:* haz clic en cualquier día para filtrar solo las comisiones de esa fecha (vuelve a hacer clic o pulsa *Ver todo el período* para quitar el filtro).
4. *Liquidar o compartir por especialista (*Comisiones por especialista*):*
   • *Ver perfil:* abre el historial completo individual con buscador y filtros propios.
   • *WhatsApp:* abre WhatsApp con el resumen detallado ya redactado para la especialista.
   • *Marcar pagado:* liquida todas las comisiones pendientes de esa especialista en el período elegido.
5. *Editar o pagar 1 solo servicio (*Historial de servicios y comisiones*):*
   • Clic en el *lápiz* (`✏️`) → escribe el valor (ej. `45000` o `40+2` que suma `$42.000`) → *Guardar*.
   • Clic en *Pagar* (o *Reabrir* si necesitas devolverla a pendiente).
6. *Crear regla automática:* botón *Nueva regla* (`+`) arriba a la derecha → *Nombre de la regla* (obligatorio), *Tipo* (*Porcentaje (%)* o *Monto fijo*), valor (obligatorio), *Trabajadora* (todas o específica), *Servicio* (todos o específico), switch *Regla activa* → *Guardar*.$pas$,
  $jb$[{"campo":"Nombre / Tipo / Valor (Nueva regla)","tipo":"texto / select / número","obligatorio":true,"valor_defecto":"Porcentaje (%)","nota":"Si es porcentaje, entre 0 y 100."},{"campo":"Trabajadora / Servicio (Nueva regla)","tipo":"selects","obligatorio":false,"valor_defecto":"Todas / Todos","nota":"Puedes hacer reglas generales o específicas."},{"campo":"Edición inline de comisión","tipo":"texto (ej. 45000 o 40+2)","obligatorio":true,"valor_defecto":"Valor actual","nota":"En sumas con '+', valores < 1000 se multiplican por 1.000."}]$jb$::jsonb,
  $tr$• *No aparece la pestaña Comisiones:* Revisa en *Ajustes → Módulos activos* que el switch *Comisiones* esté encendido.
• *Las citas Canceladas o No asistió no suman comisión:* Se excluyen automáticamente del cálculo.$tr$,
  $faq$• *¿Cómo funciona escribir `40+2`?* Cualquier número menor a 1.000 separado por `+` se multiplica por 1.000 y se suma: `40+2` = `$42.000`, `35+20+2` = `$57.000`.$faq$,
  NULL,
  NULL,
  8,
  TRUE,
  NOW()
)
ON CONFLICT (slug) DO UPDATE SET
  sistema = EXCLUDED.sistema,
  modulo = EXCLUDED.modulo,
  ruta_app = EXCLUDED.ruta_app,
  titulo = EXCLUDED.titulo,
  resumen = EXCLUDED.resumen,
  keywords = EXCLUDED.keywords,
  prerrequisitos = EXCLUDED.prerrequisitos,
  preguntas_diagnosticas = EXCLUDED.preguntas_diagnosticas,
  pasos_detallados = EXCLUDED.pasos_detallados,
  campos_formulario = EXCLUDED.campos_formulario,
  trampas_y_errores = EXCLUDED.trampas_y_errores,
  preguntas_frecuentes = EXCLUDED.preguntas_frecuentes,
  captura_guia_url = COALESCE(EXCLUDED.captura_guia_url, public.veronica_conocimiento_sistema.captura_guia_url),
  captura_guia_caption = COALESCE(EXCLUDED.captura_guia_caption, public.veronica_conocimiento_sistema.captura_guia_caption),
  prioridad = EXCLUDED.prioridad,
  activo = TRUE,
  updated_at = NOW();

INSERT INTO public.veronica_conocimiento_sistema (
  slug, sistema, modulo, ruta_app, titulo, resumen, keywords,
  prerrequisitos, preguntas_diagnosticas, pasos_detallados,
  campos_formulario, trampas_y_errores, preguntas_frecuentes,
  captura_guia_url, captura_guia_caption, prioridad, activo, updated_at
) VALUES (
  $s$softbook-recordatorios-pagos-caja$s$,
  $sys$SoftBook$sys$,
  $mod$Recordatorios de Pagos Fijos y Resumen de Caja$mod$,
  $rt$/recordatorios$rt$,
  $tit$Cómo crear recordatorios de gastos fijos (luz, agua, arriendo, internet), registrar pagos y ver el Resumen de caja$tit$,
  $res$Módulo `/recordatorios`: gastos recurrentes (Mensual, Quincenal, Semanal, Pago único), alertas sonoras (silenciar hoy), marcar/deshacer pago con monto real, pestaña Historial y pestaña Resumen de caja (Ingresos - Comisiones - Gastos = Balance neto).$res$,
  ARRAY[$kw$recordatorios$kw$, $kw$gastos fijos$kw$, $kw$pagos del mes$kw$, $kw$luz$kw$, $kw$agua$kw$, $kw$internet$kw$, $kw$arriendo$kw$, $kw$insumos$kw$, $kw$resumen de caja$kw$, $kw$balance neto$kw$, $kw$silenciar alerta$kw$, $kw$marcar pagado gasto$kw$, $kw$deshacer pago$kw$]::text[],
  $pre$Rol *Propietaria*, *Administradora* o *Recepción* (bloqueado para *Especialistas*; solo admins pueden eliminar recordatorios).$pre$,
  $diag$¿Quieres crear un recordatorio nuevo de un gasto fijo, marcar uno como pagado o revisar el Resumen de caja del mes?$diag$,
  $pas$1. Entra a *Recordatorios* (`/recordatorios`, en celular se llama *Pagos*).
2. *Crear recordatorio:* haz clic en *Nuevo recordatorio* (`+`) o usa los 5 atajos rápidos (*+ Luz*, *+ Agua*, *+ Internet*, *+ Arriendo del local*, *+ Insumos de belleza*):
   • *Nombre del pago* (obligatorio), *Categoría* (8 opciones), *Valor estimado* (obligatorio).
   • *Frecuencia:* *Mensual*, *Quincenal* (2 veces al mes), *Semanal* o *Pago único*.
   • *Día de vencimiento* (1–31 en mensual, 1–15 en quincenal) o *Fecha* (en semanal/único).
   • *Avisar con anticipación* (0 a 10 días antes; por defecto 3 días), *Cuenta/Referencia* (opcional), *Notas* (opcional) y switch *Activar sonido de alerta*.
   → clic en *Guardar recordatorio*.
3. *Registrar un pago:* en *Pagos del mes*, clic en *Pagar* (o *Marcar pagado* en el banner urgente) → confirma el *Valor real pagado*, elige *Método de pago* (Nequi por defecto), *Referencia* y *Observación* opcionales → *Confirmar pago* (puedes revertirlo con *Deshacer*).
4. *Sonido de alerta:* arriba tienes *Probar sonido* y *Alerta activa / Silenciado hoy*.
5. *Otras pestañas:* *Historial* (últimos 250 pagos) y *Resumen de caja* (muestra *Ingresos cobrados*, *Comisiones del mes*, *Gastos fijos pagados*, *Balance neto estimado* y desglose por método de pago).$pas$,
  $jb$[{"campo":"Nombre / Categoría / Valor estimado / Frecuencia","tipo":"texto / select / número / select","obligatorio":true,"valor_defecto":"Servicios públicos / Mensual","nota":"Todos obligatorios."},{"campo":"Día de vencimiento o Fecha","tipo":"número o date","obligatorio":true,"valor_defecto":"Día 10 o hoy","nota":"En mensual, si pones 31 se ajusta automático en meses cortos."},{"campo":"Valor real pagado / Método de pago (Registrar pago)","tipo":"número / select","obligatorio":true,"valor_defecto":"Estimado / Nequi","nota":"Actualiza automáticamente el total real del mes."}]$jb$::jsonb,
  $tr$• *No puedo borrar un recordatorio:* El botón *basurero* solo aparece para *Propietaria* y *Administradora* (Recepción puede crear, editar y marcar pagado, pero no eliminar).
• *Acceso restringido:* Las *Especialistas* no tienen acceso a `/recordatorios`.$tr$,
  $faq$• *¿Tengo que volver a crear Luz, Agua y Arriendo cada mes?* No, se renuevan automáticamente cada mes según la frecuencia elegida.$faq$,
  NULL,
  NULL,
  7,
  TRUE,
  NOW()
)
ON CONFLICT (slug) DO UPDATE SET
  sistema = EXCLUDED.sistema,
  modulo = EXCLUDED.modulo,
  ruta_app = EXCLUDED.ruta_app,
  titulo = EXCLUDED.titulo,
  resumen = EXCLUDED.resumen,
  keywords = EXCLUDED.keywords,
  prerrequisitos = EXCLUDED.prerrequisitos,
  preguntas_diagnosticas = EXCLUDED.preguntas_diagnosticas,
  pasos_detallados = EXCLUDED.pasos_detallados,
  campos_formulario = EXCLUDED.campos_formulario,
  trampas_y_errores = EXCLUDED.trampas_y_errores,
  preguntas_frecuentes = EXCLUDED.preguntas_frecuentes,
  captura_guia_url = COALESCE(EXCLUDED.captura_guia_url, public.veronica_conocimiento_sistema.captura_guia_url),
  captura_guia_caption = COALESCE(EXCLUDED.captura_guia_caption, public.veronica_conocimiento_sistema.captura_guia_caption),
  prioridad = EXCLUDED.prioridad,
  activo = TRUE,
  updated_at = NOW();

INSERT INTO public.veronica_conocimiento_sistema (
  slug, sistema, modulo, ruta_app, titulo, resumen, keywords,
  prerrequisitos, preguntas_diagnosticas, pasos_detallados,
  campos_formulario, trampas_y_errores, preguntas_frecuentes,
  captura_guia_url, captura_guia_caption, prioridad, activo, updated_at
) VALUES (
  $s$softbook-whatsapp-ui-greenapi$s$,
  $sys$SoftBook$sys$,
  $mod$WhatsApp Web UI y Conexión Green API$mod$,
  $rt$/whatsapp$rt$,
  $tit$Cómo usar la bandeja de WhatsApp en SoftBook, pausar/reactivar a Sofía, atender alertas de recepción y conectar Green API$tit$,
  $res$Bandeja en tiempo real `/whatsapp`: filtros (Piden recepción, No leídos, Equipo, Sofía, Asesor), modo Automático vs Manual por chat y global, sincronizar historial, y modal 'Configuración técnica de WhatsApp' con Green API.$res$,
  ARRAY[$kw$whatsapp softbook$kw$, $kw$bandeja whatsapp$kw$, $kw$green api$kw$, $kw$conectar whatsapp$kw$, $kw$tomar chat$kw$, $kw$pausar sofia$kw$, $kw$devolver a sofia$kw$, $kw$reactivar sofia$kw$, $kw$sincronizar historial$kw$, $kw$verificar conexion$kw$, $kw$webhook$kw$, $kw$piden recepcion$kw$, $kw$atendida$kw$, $kw$bot pausado$kw$, $kw$configuracion tecnica$kw$]::text[],
  $pre$Rol *Propietaria*, *Administradora* o *Recepción* (solo admins pueden usar el engranaje técnico y el encendido global del bot).$pre$,
  $diag$¿Quieres reactivar a Sofía en un chat puntual, encender/pausar el bot para todo el salón, o conectar/verificar tu instancia de Green API?$diag$,
  $pas$A) ATENDER CHATS Y CAMBIAR ENTRE SOFÍA / RECEPCIÓN (`/whatsapp`):
1. Izquierda: busca por nombre/número o usa las pestañas *Todos*, *Piden recepción* (cuando hay alertas), *No leídos*, *Equipo* (tus estilistas), *Sofía* (chats en automático) y *Asesor* (chats en manual).
2. Al abrir un chat, en el encabezado derecho tienes:
   • *Atendida* (campana tachada, si pedía recepción): apaga la alarma sonora de recepción.
   • *Sincronizar* (`↻`): trae los últimos mensajes desde WhatsApp real (Green API).
   • *Tomar chat (pausar Sofía)* ↔ *Devolver a Sofía*: cambia ese chat específico entre Manual y Automático.
3. Si escribes y envías un mensaje abajo (o respondes desde el celular físico del salón), el chat pasa automáticamente a modo *Manual* para no chocar contigo.

B) ENCENDER/PAUSAR BOT GLOBAL Y CONECTAR GREEN API (solo Propietaria/Administradora):
1. En el encabezado izquierdo de *WhatsApp*, tienes el botón *ícono de robot* (enciende/pausa a Sofía globalmente) y el *engranaje* (`⚙️`, *Configuración técnica de WhatsApp*).
2. Dentro del engranaje configura:
   • *Número de WhatsApp del negocio (con +57)* (ej. `+573163511784`).
   • *Estado del canal:* *Activo* o *Pausado*.
   • Tarjeta *Conexión Green API*: *apiUrl* (ej. `https://7107.api.greenapi.com`), *idInstance* y *apiTokenInstance* (si ya está guardado puedes dejarlo vacío para conservarlo).
   • Copia el *Webhook URL* con el botón *Copiar* y pégalo en tu panel de Green API → Webhooks.
   • Enciende el switch *Confirmación automática al agendar y recordatorio 24h*.
3. Haz clic en *Guardar configuración* y DESPUÉS haz clic en *Verificar conexión* (el botón de verificar se bloquea si tienes cambios sin guardar).$pas$,
  $jb$[{"campo":"Número de WhatsApp (con +57)","tipo":"tel","obligatorio":true,"valor_defecto":"","nota":"Formato internacional obligatorio si Estado = Activo."},{"campo":"Estado del canal","tipo":"select","obligatorio":true,"valor_defecto":"paused","nota":"Activo o Pausado."},{"campo":"apiUrl / idInstance / apiTokenInstance","tipo":"texto / número / password","obligatorio":false,"valor_defecto":"","nota":"Si llenas uno, apiUrl e idInstance son obligatorios (y token si no había uno guardado)."},{"campo":"Confirmación automática al agendar y recordatorio 24h","tipo":"switch","obligatorio":false,"valor_defecto":"OFF","nota":"Habilita avisos automáticos."}]$jb$::jsonb,
  $tr$• *El botón 'Verificar conexión' está deshabilitado:* Primero debes hacer clic en *Guardar configuración*.
• *'Sofía dejó de responder en un chat':* Alguien respondió desde la bandeja o desde el celular de WhatsApp y el chat pasó a *Manual*. Abre ese chat y haz clic en *Devolver a Sofía*.
• *'Encender bot' está deshabilitado:* Primero cambia *Estado del canal* a *Activo* y guarda.$tr$,
  $faq$• *¿Por qué sale la etiqueta 'WhatsApp teléfono' en algunos mensajes enviados?* Porque alguien respondió directamente desde el teléfono físico del salón (y eso también pausa a Sofía en ese chat para no cruzarse).$faq$,
  NULL,
  NULL,
  9,
  TRUE,
  NOW()
)
ON CONFLICT (slug) DO UPDATE SET
  sistema = EXCLUDED.sistema,
  modulo = EXCLUDED.modulo,
  ruta_app = EXCLUDED.ruta_app,
  titulo = EXCLUDED.titulo,
  resumen = EXCLUDED.resumen,
  keywords = EXCLUDED.keywords,
  prerrequisitos = EXCLUDED.prerrequisitos,
  preguntas_diagnosticas = EXCLUDED.preguntas_diagnosticas,
  pasos_detallados = EXCLUDED.pasos_detallados,
  campos_formulario = EXCLUDED.campos_formulario,
  trampas_y_errores = EXCLUDED.trampas_y_errores,
  preguntas_frecuentes = EXCLUDED.preguntas_frecuentes,
  captura_guia_url = COALESCE(EXCLUDED.captura_guia_url, public.veronica_conocimiento_sistema.captura_guia_url),
  captura_guia_caption = COALESCE(EXCLUDED.captura_guia_caption, public.veronica_conocimiento_sistema.captura_guia_caption),
  prioridad = EXCLUDED.prioridad,
  activo = TRUE,
  updated_at = NOW();

INSERT INTO public.veronica_conocimiento_sistema (
  slug, sistema, modulo, ruta_app, titulo, resumen, keywords,
  prerrequisitos, preguntas_diagnosticas, pasos_detallados,
  campos_formulario, trampas_y_errores, preguntas_frecuentes,
  captura_guia_url, captura_guia_caption, prioridad, activo, updated_at
) VALUES (
  $s$softbook-ajustes$s$,
  $sys$SoftBook$sys$,
  $mod$Ajustes del Salón, Horarios, IA, Procedimientos Externos y Módulos$mod$,
  $rt$/ajustes$rt$,
  $tit$Cómo configurar Datos del negocio, Horarios, Asistente IA (Sofía), Procedimientos externos y Módulos activos$tit$,
  $res$Pantalla `/ajustes`: 5 secciones (las 3 primeras se guardan con el botón 'Guardar cambios' arriba; Procedimientos externos y Módulos activos se guardan al instante).$res$,
  ARRAY[$kw$ajustes$kw$, $kw$configuracion softbook$kw$, $kw$horario$kw$, $kw$horarios$kw$, $kw$ultima entrada$kw$, $kw$salida maxima$kw$, $kw$asistente ia$kw$, $kw$tono$kw$, $kw$faq$kw$, $kw$preguntas frecuentes$kw$, $kw$whatsapp asesor$kw$, $kw$debounce$kw$, $kw$procedimientos externos$kw$, $kw$unas$kw$, $kw$cejas$kw$, $kw$pestanas$kw$, $kw$modulos activos$kw$, $kw$guardar cambios$kw$]::text[],
  $pre$Solo *Propietaria* y *Administradora* pueden editar (Recepción y Especialista ven los campos en solo lectura).$pre$,
  $diag$¿Qué necesitas cambiar en *Ajustes*: horarios de atención, datos del salón, configuración de Sofía (tono/FAQ/teléfono de asesor), especialistas externos (uñas/cejas/pestañas) o activar un módulo?$diag$,
  $pas$Entra a *Ajustes* (`/ajustes`) en el menú:
1. *Datos del negocio:* *Nombre* (obligatorio), *Teléfono*, *Correo*, *Dirección*.
2. *Horario de atención (entrada y salida máxima):*
   • Atajos rápidos: *Copiar Lunes a todos*, *Lun–Sáb 8am–6pm* o *Todos los días*.
   • Por cada día (Lunes a Domingo): switch abierto/cerrado, *Abre*, *Última entrada* y *Salida máx.* (hasta qué hora pueden terminar los procedimientos largos).
3. *Asistente de IA (WhatsApp):*
   • *Nombre del asistente* (por defecto `Sofía`), *Tono de atención* (4 opciones), *WhatsApp del asesor* (a donde llegan alertas cuando alguien pide asesor; puedes poner varios números separados por coma), *Espera para agrupar mensajes seguidos* (`5` a `15` segundos; recomendado `8 segundos`), *Mensaje de bienvenida* y *Preguntas frecuentes (FAQ)* (*Agregar pregunta*).
   ⚠️ **IMPORTANTE:** Después de editar cualquiera de las secciones 1, 2 o 3, haz clic en el botón *Guardar cambios* arriba a la derecha.
4. *Procedimientos externos / Contacto directo* (se guarda al instante):
   • Para servicios del local que NO llevan agenda en SoftBook (ej. uñas, cejas, pestañas). Clic en *Agregar especialista* → llena *Nombre*, *Teléfono / WhatsApp*, *Servicios que ofrece* y *Palabras clave* separadas por coma → *Guardar contacto*.
5. *Módulos activos* (se guarda al instante al mover el switch):
   • *Comisiones*, *Pagos*, *WhatsApp* y *Agente IA*.$pas$,
  $jb$[{"campo":"Nombre (Datos del negocio)","tipo":"texto","obligatorio":true,"valor_defecto":"","nota":"Obligatorio. Guardar con 'Guardar cambios'."},{"campo":"Abre / Última entrada / Salida máx. por día","tipo":"switches + selects","obligatorio":false,"valor_defecto":"Lun-Sáb 8am-6pm (salida 8pm)","nota":"Guardar con 'Guardar cambios'."},{"campo":"Nombre asistente / Tono / WhatsApp asesor / Espera / Bienvenida / FAQ","tipo":"inputs/selects","obligatorio":false,"valor_defecto":"Sofía / 8s","nota":"FAQs vacías se descartan al guardar. Guardar con 'Guardar cambios'."},{"campo":"Nombre / Teléfono / Servicios / Palabras clave (Externos)","tipo":"textos","obligatorio":true,"valor_defecto":"","nota":"Los 3 primeros son obligatorios; se guarda con 'Guardar contacto'."}]$jb$::jsonb,
  $tr$• *Cambiar horarios o FAQ y salir sin darle 'Guardar cambios':* Los cambios en Datos del negocio, Horarios y Asistente IA NO se guardan solos; debes pulsar *Guardar cambios* arriba.
• *Poner en 'WhatsApp del asesor' el MISMO número del bot:* El sistema bloquea auto-enviarse mensajes; usa el celular personal de recepción o dueña.$tr$,
  $faq$• *¿Qué diferencia hay entre 'Última entrada' y 'Salida máx.'?* *Última entrada* es hasta qué hora se puede empezar una cita, y *Salida máx.* es hasta qué hora se permite que termine un procedimiento largo.$faq$,
  NULL,
  NULL,
  8,
  TRUE,
  NOW()
)
ON CONFLICT (slug) DO UPDATE SET
  sistema = EXCLUDED.sistema,
  modulo = EXCLUDED.modulo,
  ruta_app = EXCLUDED.ruta_app,
  titulo = EXCLUDED.titulo,
  resumen = EXCLUDED.resumen,
  keywords = EXCLUDED.keywords,
  prerrequisitos = EXCLUDED.prerrequisitos,
  preguntas_diagnosticas = EXCLUDED.preguntas_diagnosticas,
  pasos_detallados = EXCLUDED.pasos_detallados,
  campos_formulario = EXCLUDED.campos_formulario,
  trampas_y_errores = EXCLUDED.trampas_y_errores,
  preguntas_frecuentes = EXCLUDED.preguntas_frecuentes,
  captura_guia_url = COALESCE(EXCLUDED.captura_guia_url, public.veronica_conocimiento_sistema.captura_guia_url),
  captura_guia_caption = COALESCE(EXCLUDED.captura_guia_caption, public.veronica_conocimiento_sistema.captura_guia_caption),
  prioridad = EXCLUDED.prioridad,
  activo = TRUE,
  updated_at = NOW();

INSERT INTO public.veronica_conocimiento_sistema (
  slug, sistema, modulo, ruta_app, titulo, resumen, keywords,
  prerrequisitos, preguntas_diagnosticas, pasos_detallados,
  campos_formulario, trampas_y_errores, preguntas_frecuentes,
  captura_guia_url, captura_guia_caption, prioridad, activo, updated_at
) VALUES (
  $s$softbook-bot-sofia-flujos-clientas$s$,
  $sys$SoftBook$sys$,
  $mod$Bot Sofía - Cómo Atiende Clientas por WhatsApp$mod$,
  $rt$/whatsapp$rt$,
  $tit$Cómo funciona el bot Sofía con clientas: valoración capilar, aprobación de estilistas, contrapropuestas, recordatorios y asesor$tit$,
  $res$Reglas exactas programadas en Sofía (ai-agent-handler + approval_flow + daily-reconfirmations): servicios externos, Paso 0 de valoración capilar sobreagendable, flujo obligatorio de aprobación por WhatsApp con la estilista, recordatorios adaptativos y derivación a recepción.$res$,
  ARRAY[$kw$sofia$kw$, $kw$bot sofia$kw$, $kw$valoracion capilar$kw$, $kw$aprobacion estilista$kw$, $kw$contrapropuesta$kw$, $kw$recordatorio 24h$kw$, $kw$recordatorio adaptativo$kw$, $kw$confirmar por whatsapp$kw$, $kw$reprogramar whatsapp$kw$, $kw$duracion$kw$, $kw$servicios externos$kw$, $kw$derivar asesor$kw$, $kw$no responde gracias$kw$, $kw$debounce$kw$]::text[],
  $pre$Canal de WhatsApp en estado *Activo*, *Agente IA* encendido y chat en modo *Automático*.$pre$,
  $diag$¿Tienes duda sobre por qué Sofía hizo algo específico con una clienta (valoración capilar, pedir aprobación a la estilista, recordatorios, servicios externos o derivación a asesor)?$diag$,
  $pas$COMPORTAMIENTOS EXACTOS DE SOFÍA CON CLIENTAS:
1. *Servicios externos (uñas, cejas, pestañas, depilación):* Si la clienta pide solo un procedimiento configurado en *Procedimientos externos*, Sofía le responde directo el nombre, teléfono y enlace de WhatsApp de esa especialista sin pedir valoración capilar.
2. *Paso 0 obligatorio (Valoración capilar):* Para procedimientos de cabello, Sofía siempre pregunta si ya se hizo *valoración capilar*.
   • *Si NO se ha hecho valoración:* le agenda una *Valoración capilar* directo (sin costo, mínimo 30 min, advirtiendo que puede esperar un poco). ⚠️ Por diseño, la valoración **SÍ permite sobreagendamiento** (solo respeta horario del salón y días libres/bloqueos de la estilista) y avisa a la estilista con `⚠️ SOBREAGENDADA`.
   • *Si SÍ se hizo valoración:* pregunta qué le recomendaron, consulta servicios y disponibilidad real (nunca le dice a la clienta cuánto dura ni a qué hora termina el procedimiento, solo la hora de inicio) y le pide nombre y apellido completos si no están registrados.
3. *Aprobación obligatoria de la estilista:* Para combos/tratamientos, Sofía NO agenda directo sin permiso — primero le escribe por WhatsApp a la estilista elegida (*Sí*, proponer otro día/hora, o *No puedo*; vence en 24h):
   • Si la estilista dice *Sí*: se crea la cita como *Agendada* (sin confirmar) y se avisa a la clienta.
   • Si propone otro día/hora: Sofía le pregunta a la clienta si acepta con ella (*Sí, con ella*) o prefiere otra estilista.
   • Si dice *No puedo*: Sofía escala automáticamente a la siguiente estilista libre en esa misma hora, o busca otros horarios en los próximos 4 días, o ofrece pasar con asesora / visita presencial.
4. *Recordatorios adaptativos automáticos:* Para citas en estado *Agendada* con consentimiento WhatsApp: se envía **24h antes** (si agendó con >=24h), **8h antes** (10–24h), **2h antes** (4–10h) o **1h antes** (1–4h). Si agendó con <1h no envía recordatorio extra. La clienta responde `1` / `Sí confirmo` (confirma y avisa a estilista) o `2` / `No puedo asistir` (Sofía pregunta si reprograma o cancela).
5. *Reprogramar por Sofía:* Cancela la cita vieja (`Cancelada y reagendada`) y crea una cita nueva enlazada para mantener historial limpio y avisar a la(s) estilista(s).
6. *Pedir asesor:* Cuando una clienta pide asesoría o un humano, Sofía dispara la alerta sonora en SoftBook y escribe al *WhatsApp del asesor*, pero **deja el chat en modo Automático** a propósito hasta que alguien responda o pulse *Tomar chat*.
7. *Silencio inteligente y espera de 8s:* Agrupa ráfagas de mensajes seguidos durante ~8 segundos (configurable 5–15s en Ajustes) y se queda en silencio cuando la clienta se despide (*'gracias'*, *'chao'*, *'ok'* sin preguntas).$pas$,
  $jb$[]$jb$::jsonb,
  $tr$• *'Sofía siguió hablando después de pedir asesor':* Es intencional para no dejar tirada a la clienta; se pausa apenas recepción responde desde SoftBook, responde desde el celular físico o hace clic en *Tomar chat*.
• *'Sofía no respondió a un Gracias o OK':* Es intencional para no alargar despedidas; si la clienta vuelve a preguntar algo, Sofía responde normal.$tr$,
  $faq$• *¿Sofía adapta el trato si escribe un hombre?* Sí, detecta el nombre y si es masculino usa trato cordial sin palabras como 'linda' o 'preciosa'.
• *¿Sofía entiende notas de voz?* No escucha el audio; solo ve `[Mensaje de voz]`, por lo que recepción puede escucharlo o Sofía pedirá que escriban los detalles.$faq$,
  NULL,
  NULL,
  9,
  TRUE,
  NOW()
)
ON CONFLICT (slug) DO UPDATE SET
  sistema = EXCLUDED.sistema,
  modulo = EXCLUDED.modulo,
  ruta_app = EXCLUDED.ruta_app,
  titulo = EXCLUDED.titulo,
  resumen = EXCLUDED.resumen,
  keywords = EXCLUDED.keywords,
  prerrequisitos = EXCLUDED.prerrequisitos,
  preguntas_diagnosticas = EXCLUDED.preguntas_diagnosticas,
  pasos_detallados = EXCLUDED.pasos_detallados,
  campos_formulario = EXCLUDED.campos_formulario,
  trampas_y_errores = EXCLUDED.trampas_y_errores,
  preguntas_frecuentes = EXCLUDED.preguntas_frecuentes,
  captura_guia_url = COALESCE(EXCLUDED.captura_guia_url, public.veronica_conocimiento_sistema.captura_guia_url),
  captura_guia_caption = COALESCE(EXCLUDED.captura_guia_caption, public.veronica_conocimiento_sistema.captura_guia_caption),
  prioridad = EXCLUDED.prioridad,
  activo = TRUE,
  updated_at = NOW();

INSERT INTO public.veronica_conocimiento_sistema (
  slug, sistema, modulo, ruta_app, titulo, resumen, keywords,
  prerrequisitos, preguntas_diagnosticas, pasos_detallados,
  campos_formulario, trampas_y_errores, preguntas_frecuentes,
  captura_guia_url, captura_guia_caption, prioridad, activo, updated_at
) VALUES (
  $s$softbook-bot-sofia-estilistas-errores$s$,
  $sys$SoftBook$sys$,
  $mod$Bot Sofía - Estilistas por WhatsApp y Solución de Errores$mod$,
  $rt$/whatsapp$rt$,
  $tit$Qué pueden hacer las estilistas escribiéndole a Sofía por WhatsApp y cómo solucionar errores frecuentes de SoftBook$tit$,
  $res$Comandos naturales de las trabajadoras desde su propio WhatsApp (aprobar/rechazar/contraproponer citas, ver su agenda/horarios libres/comisiones, pedir o quitar día libre/medio día) y matriz completa de solución de errores.$res$,
  ARRAY[$kw$estilista whatsapp$kw$, $kw$trabajadora whatsapp$kw$, $kw$aprobar cita$kw$, $kw$mis comisiones whatsapp$kw$, $kw$mi agenda whatsapp$kw$, $kw$dia libre whatsapp$kw$, $kw$sofia no responde$kw$, $kw$error softbook$kw$, $kw$no llego recordatorio$kw$, $kw$no llego aviso estilista$kw$, $kw$sobreagendada$kw$, $kw$noaccount$kw$]::text[],
  $pre$El celular de la estilista debe estar guardado en *Servicios y Equipo → Trabajadoras* (activo y distinto al número del bot).$pre$,
  $diag$¿Te está pasando un error con Sofía/WhatsApp o quieres saber qué le puede pedir una estilista a Sofía desde su celular?$diag$,
  $pas$QUÉ PUEDE HACER UNA ESTILISTA ESCRIBIÉNDOLE A SOFÍA DESDE SU WHATSAPP:
*(Sofía la reconoce automáticamente por su celular y le da trato interno; nunca le revela citas ni comisiones de compañeras).*
1. *Responder solicitudes de cita:* escribir `Sí` / `Dale` (aprueba), `No puedo` (rechaza y Sofía escala a otra), o proponer otro horario (ej. `'Ese día no, pero el sábado a las 10 am sí'`).
2. *Consultar su agenda:* `'mi agenda'`, `'mis citas esta semana'`, `'qué tengo hoy'` (incluye duración, tiempo extra, almuerzo y partes).
3. *Ver espacios libres:* `'horarios libres mañana'`, `'qué espacios tengo el viernes'`.
4. *Ver sus propias comisiones:* `'cuánto llevo en comisiones'` (muestra pendiente, pagado y total de la quincena/período).
5. *Reportar día libre, medio día o bloqueo:* `'el viernes tengo día libre'`, `'mañana solo trabajo en la mañana'` (`8am–1pm`), `'en la tarde'` (`1pm–6pm`), o `'el jueves de 2 a 4 pm tengo cita médica'`. Si ya tenía citas en ese horario, Sofía le avisa cuáles chocan y notifica a recepción (NO las cancela solas).
6. *Quitar un día libre:* `'ya sí puedo trabajar el viernes'` o `'quítame el día libre del 18'`.
7. *Ver precios y duraciones del catálogo:* `'precios de servicios'` (a estilistas SÍ les muestra duraciones).

SOLUCIÓN DE ERRORES FRECUENTES EN SOFTBOOK:
• *Sofía dejó de responder en un chat:* Abre `/whatsapp` → selecciona el chat → haz clic en *Devolver a Sofía* (se había pasado a *Manual* porque alguien respondió desde recepción o desde el celular).
• *La estilista no recibe avisos ni solicitudes:* Revisa en *Servicios y Equipo → Trabajadoras* que tenga celular válido, esté *Activa*, y que su celular NO sea el mismo del bot.
• *El asesor no recibe alertas de derivación:* Configura un número diferente al del bot en *Ajustes → WhatsApp del asesor* y dale *Guardar cambios*.
• *No llegó recordatorio a una clienta:* Revisa 4 cosas: (1) cita agendada con < 1 hora de anticipación no lleva recordatorio, (2) que la clienta tenga *Autoriza recordatorios por WhatsApp* ON y número válido en *Clientas*, (3) que la cita esté en *Agendada* (si ya está *Confirmada* no manda recordatorio), (4) si el número no tiene WhatsApp (`noaccount`), el sistema deja de reintentar hasta que corrijas el número.
• *Tarda ~8 segundos en responder Sofía:* Es el tiempo normal de espera (*debounce*) para agrupar mensajes seguidos; puedes cambiarlo de 5 a 15s en *Ajustes*.$pas$,
  $jb$[]$jb$::jsonb,
  $tr$• *La estilista NO puede cancelar ni mover citas de clientas directo por WhatsApp:* Si escribe que no puede atender una cita ya agendada, Sofía avisa a recepción/asesor para que la muevan desde la Agenda.
• *Si una clienta respondió a un recordatorio después de 30 horas o la cita ya se movió:* El sistema avisa que el recordatorio venció y debe confirmarse o gestionarse manualmente.$tr$,
  $faq$• *¿Qué pasa si dice 'asistente inteligente está temporalmente ocupado'?* Fallaron temporalmente los servidores de IA (Gemini y Groq) y Sofía activó el menú de respaldo (`1` servicios, `2` horarios/dirección, `3` asesor); se normaliza solo en unos minutos.$faq$,
  NULL,
  NULL,
  9,
  TRUE,
  NOW()
)
ON CONFLICT (slug) DO UPDATE SET
  sistema = EXCLUDED.sistema,
  modulo = EXCLUDED.modulo,
  ruta_app = EXCLUDED.ruta_app,
  titulo = EXCLUDED.titulo,
  resumen = EXCLUDED.resumen,
  keywords = EXCLUDED.keywords,
  prerrequisitos = EXCLUDED.prerrequisitos,
  preguntas_diagnosticas = EXCLUDED.preguntas_diagnosticas,
  pasos_detallados = EXCLUDED.pasos_detallados,
  campos_formulario = EXCLUDED.campos_formulario,
  trampas_y_errores = EXCLUDED.trampas_y_errores,
  preguntas_frecuentes = EXCLUDED.preguntas_frecuentes,
  captura_guia_url = COALESCE(EXCLUDED.captura_guia_url, public.veronica_conocimiento_sistema.captura_guia_url),
  captura_guia_caption = COALESCE(EXCLUDED.captura_guia_caption, public.veronica_conocimiento_sistema.captura_guia_caption),
  prioridad = EXCLUDED.prioridad,
  activo = TRUE,
  updated_at = NOW();

NOTIFY pgrst, 'reload schema';
