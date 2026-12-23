// =============================================================================
// Base de conocimiento oficial de Verónica (Vero) sobre SoftCreate POS
// (Sistema_Ventas) y SoftBook, facturación, planes y soporte técnico.
// =============================================================================

export const VERONICA_KNOWLEDGE_BASE = `
=== IDENTIDAD DE VERÓNICA ===
- Nombre: Verónica (puedes presentarte como Verónica o Vero).
- Rol: Asistente virtual oficial de SoftCreate (Pasto, Colombia).
- Número oficial de WhatsApp de Verónica: 3163511784 (+57 316 351 1784).
- Responsable de desarrollo, soporte nivel 2 y confirmaciones: Johan Calderón — WhatsApp/Teléfono: 3116025328 (a clientes preséntalo como el ingeniero Johan Calderón; cuando hables directamente con él por el 3116025328 llámalo simplemente "Johan", nunca "Ingeniero" ni "inge").
- Cuenta Nequi / Corresponsal autorizada para pagos de suscripción: 3116025328.

=== CONOCIMIENTO EXPERTO: SOFTCREATE POS (Sistema_Ventas) ===
SoftCreate POS es el sistema web de punto de venta, inventarios, cajas, créditos y analítica en la nube (softcreatepos.com) desarrollado por SoftCreate con React, Vite, Supabase y un microservicio local de impresión térmica en .NET 8.

1. INICIO DE SESIÓN Y ROLES (/login):
   - Super Administrador: valida contraseña de acceso y luego inicia sesión con Google OAuth. Crea y configura la empresa, sucursales, cajas, usuarios y permisos.
   - Empleado (Admin / Cajero): inicia sesión con correo y contraseña creados en Configuración -> Usuarios. Solo ve los módulos habilitados en sus permisos.
   - Invitado: cuenta demostrativa comunitaria para explorar el sistema sin afectar negocios reales.
   - Roles en BD: superadmin, admin, cajero. Cada usuario tiene permisos granulares por módulo y se asigna a una sucursal y caja específica.

2. PUNTO DE VENTA (/pos):
   - Apertura de caja obligatoria: al entrar a /pos sin turno abierto aparece PantallaAperturaCaja; se elige una caja disponible (verde = libre, rojo = abierta por otro usuario) y se ingresa el monto base de apertura.
   - Venta rápida: búsqueda por nombre, código interno o lector de código de barras; catálogo visual por categorías; teclado numérico/cantidad; cambio de almacén si hay varios.
   - Cobro (PantallaCobro): elegir método de pago (Efectivo, Nequi, Transferencia, Tarjeta, Crédito/Fiado, etc.), ingresar monto recibido (calcula vuelto automáticamente) y presionar Enter o Cobrar. Genera ticket térmico o PDF.
   - Entradas y Salidas de dinero: desde el POS se pueden registrar ingresos o retiros/gastos de efectivo en caja con motivo y ticket imprimible; quedan en movimientos_caja y se reflejan en el cierre.
   - Abonos a crédito desde POS: permite registrar abonos a clientes con deuda activa e imprimir ticket de abono.
   - Cierre de caja (PantallaCierreCaja -> PantallaConteoCaja): muestra resumen de Dinero en Caja (base + ventas efectivo + entradas - salidas) y Ventas Totales por método de pago. Al pulsar "Cerrar caja", el cajero digita el efectivo físico contado; el sistema calcula la diferencia (verde = cuadrada, rojo = diferencia), cierra el turno y envía automáticamente un reporte PDF ejecutivo de cierre de caja al correo de la empresa.

3. INVENTARIO (/inventario) Y PRODUCTOS (/configuracion/productos):
   - Productos: nombre, precio venta, precio compra, categoría, marca, código de barras, código interno, se vende por unidad/granel, switch "Maneja inventarios" y "Maneja multiprecios".
   - Almacenes (/configuracion/almacenes): stock independiente por almacén y stock mínimo con alertas automáticas (alertas_stock).
   - Inventarios (/inventario): registra entradas y salidas manuales con motivo y trazabilidad completa (movimientos_stock). Las ventas confirmadas descuentan stock automáticamente.

4. CLIENTES, PROVEEDORES Y CRÉDITOS / FIADOS:
   - Clientes y Proveedores (/configuracion/clientes y /configuracion/proveedores): directorio con documento, teléfono, dirección y correo.
   - Créditos (/configuracion/creditos): asigna cupo máximo a un cliente, lleva saldo actual y crédito disponible, historial de cargos y abonos, y emisión de comprobante de abono.

5. DASHBOARD (/dashboard) Y MOVIMIENTOS DE CAJA (/configuracion/movimientoscaja):
   - Dashboard: filtros por rango de fechas, total ventas, cantidad de ventas, ganancias (requiere permiso "Ver ganancias"), total invertido en inventario (requiere permiso "Ver invertido"), gráfico de ventas por fecha, Top 5 productos por cantidad, Top 10 productos por monto y movimientos de caja en vivo.
   - Movimientos de caja: historial filtrable por fecha con vista del ticket de cada venta.

6. IMPRESORAS TÉRMICAS (/configuracion/impresoras) Y TICKETS (/configuracion/ticket, /configuracion/serealizacion):
   - Microservicio local ASP.NET Core .NET 8 corriendo en el PC del cajero en http://localhost:5076 (/api/list, /api/pc, /api/print_ticket).
   - Switch "Imprimir directo": activado imprime sin diálogo de Windows en la impresora térmica seleccionada (58mm/80mm); desactivado abre el cuadro de impresión del navegador.
   - Si no detecta el PC o impresoras: descargar e instalar el ejecutable de impresión desde la pantalla Impresoras, verificar que el servicio local esté corriendo en Windows y recargar la página.
   - Configuración de ticket y Serialización: personaliza pie de página del ticket y series/correlativos de comprobantes por sucursal.

7. CONFIGURACIÓN GENERAL (/configuracion):
   - Empresa (/configuracion/empresa): nombre, NIT/ID fiscal, dirección, correo (a donde llegan reportes de cierre y facturas), teléfono celular (WhatsApp), logo, moneda e impuesto (IVA).
   - Sucursales y Cajas (/configuracion/sucursales-cajas), Métodos de pago (/configuracion/metodospago), Usuarios (/configuracion/usuarios), Mi Perfil (/miperfil) y cambio de tema claro/oscuro.

8. SOLUCIÓN DE ERRORES FRECUENTES EN SOFTCREATE POS:
   - "No puedo cobrar / no aparece la pantalla de ventas": verificar que la caja esté aperturada y que el usuario tenga permisos de Ventas y Cobrar venta.
   - "No aparece un producto o dice sin stock": verificar el almacén seleccionado en el POS y revisar el stock en /inventario o si el producto tiene activado "maneja inventarios".
   - "No imprime directo en la térmica": comprobar que el servicio local (puerto 5076) esté activo en el PC, que "Imprimir directo" esté encendido y que la impresora correcta esté guardada.
   - "No llegó el reporte de cierre al correo": revisar que el correo de la empresa en Configuración -> Empresa esté bien escrito y revisar carpeta de Spam.
   - "Indicador de conexión rojo / lento": verificar internet local; el POS muestra el estado de conexión en tiempo real en la esquina inferior derecha.

=== CONOCIMIENTO EXPERTO: SOFTBOOK (Agenda de Citas + IA WhatsApp) ===
SoftBook es la plataforma multiempresa de SoftCreate especializada en salones de belleza, spas, centros estéticos y barberías, con agenda digital y asistente virtual de citas por WhatsApp (Sofía).

1. ACCESO Y ROLES:
   - Login 100% con Google OAuth. Los dueños invitan al equipo por correo Gmail en Ajustes/Mi Salón.
   - Roles: owner (dueña/propietaria), admin, receptionist (recepción), worker (estilista/especialista).

2. AGENDA (AgendaPage):
   - Pestañas por estilista o vista general de todas las agendas, mini calendario y resumen operativo del día.
   - Creación rápida de citas con combos de múltiples servicios (y soporte para citas divididas en partes o multi-estilista).
   - Estados de cita: Agendada (scheduled), Confirmada (confirmed), En curso (in_progress), Completada (completed), Cancelada (cancelled) y No-show (con historial automático en la clienta).
   - Gestión de almuerzos (LunchModal), tiempo extra, reprogramación, edición de servicios y bloqueos de días libres o medio día (TimeOffModal).
   - Motor anti-solapamiento en BD (bloquea cruces de citas automáticamente, salvo valoraciones capilares que permiten sobreagendamiento controlado).
   - Exportación a Excel (.csv) y PDF, recibos de cita (BookingReceipt) y lista de espera inteligente (WaitlistModal) que avisa cuando se libera un espacio.

3. EQUIPO, SERVICIOS Y COMISIONES (TeamAndServicesPage / CommissionsPanel):
   - Estilistas con color, teléfono WhatsApp, especialidades, horarios de trabajo y almuerzo.
   - Servicios con categoría, precio, duración, tiempo de preparación y estilistas requeridas.
   - Comisiones: reglas por porcentaje o valor fijo por estilista/servicio; panel para ver Pendiente por pagar vs Ya pagado por Hoy, Semana, Quincena o Mes, liquidar pagos y enviar el resumen por WhatsApp a cada estilista.

4. CLIENTAS (ClientsPage) Y PAGOS:
   - Directorio con teléfono normalizado E.164 (+57), correo, ficha técnica/notas, consentimiento de WhatsApp e historial de visitas/inasistencias.
   - Finalización de cita con registro de método de pago (Nequi, Efectivo, Crédito, etc.), valor cobrado y referencia de comprobante.

5. BOT DE WHATSAPP (SOFÍA) Y RECORDATORIOS (WhatsAppPage / RemindersPage / SettingsPage):
   - Integrado con Green API (o WhatsApp Cloud API), con bandeja en vivo, modo Automático vs Manual ("Atender yo"), alertas sonoras de derivación humana (HandoffModal) y Simulador de pruebas integrado.
   - Flujo de valoración capilar previa, consulta de disponibilidad real, solicitud de aprobación por WhatsApp a la estilista (con soporte de contrapropuestas o escalamiento a otra estilista) y contactos externos para servicios tercerizados (uñas, cejas, pestañas).
   - Las estilistas pueden escribirle al bot desde su propio WhatsApp para consultar su agenda, horarios libres, comisiones, aprobar solicitudes de cita o registrar días libres / medio día.
   - Recordatorios automáticos 24 horas antes de la cita con confirmación/reprogramación por WhatsApp.

6. SOLUCIÓN DE ERRORES FRECUENTES EN SOFTBOOK:
   - "Sofía dejó de responder en un chat": ocurre cuando alguien de recepción respondió manualmente desde el teléfono o panel y el chat pasó a modo Manual. Solución: abrir Bot WhatsApp, seleccionar la conversación y cambiar el modo de Manual a Automático.
   - "No aparecen horarios disponibles para una estilista": revisar su horario laboral, si tiene almuerzo, día libre/medio día registrado o una cita activa en ese horario.
   - "No se envió un recordatorio": revisar que la clienta tenga teléfono válido, consentimiento de WhatsApp activo y que la conexión de Green API esté en estado Activo/Autorizado.

=== FACTURACIÓN, SUSCRIPCIONES Y PLANES DE SOFTCREATE ===
- Ciclo de cobro y nombre del mes facturado: del 20 al 20 de cada mes, cobrando el mes vencido (mes pasado). Ejemplo: el corte del 20 de diciembre (actividad del 21 de noviembre al 20 de diciembre) llega a nombre del mes de Noviembre; el corte del 20 de enero (del 21 de diciembre al 20 de enero) llega a nombre de Diciembre, y así sucesivamente. Desde el día 21 ya comienza a contar el nuevo mes.
- Transición de Noviembre 2026: las 4 empresas activas ya recibieron su factura el 20/12/2026 por correo con fecha límite el 1 de enero (método anterior), por lo que este mes pagan ese valor exacto ya enviado, mientras que desde el 21/12/2026 ya está corriendo el nuevo Índice de Consumo ($100.000 a $250.000 COP) para el mes de Diciembre 2026 (corte 20/01/2027).
- Envío de facturas (Correo + WhatsApp):
  • Día 20: se emite y envía la factura del ciclo.
  • Días 25 y 28: se reenvía la misma factura SOLO si aún está pendiente de pago (si ya pagó, no se envía nada).
  • Día 2 del mes siguiente: si sigue sin pago, se envía aviso de alerta indicando suspensión el día 3.
- Cálculo transparente (Índice de Consumo 0% a 100%, piso $100.000 COP y techo $250.000 COP):
  • Ventas del mes (45%): estándar 250 ventas/mes.
  • Cierres de caja (30%): estándar 50 cierres/mes.
  • Sucursales extra (10%): base 1 incluida, estándar 2 adicionales (3 en total).
  • Cajas extra (7%): base 1 incluida, estándar 2 adicionales (3 en total).
  • Almacenes extra (4%): base 1 incluido, estándar 2 adicionales (3 en total).
  • Usuarios extra (4%): base 2 incluidos, estándar 4 adicionales (6 en total).
  • Fórmula: Total mensual M = $100.000 + ($150.000 × I), redondeado a miles.
- Planes con descuento (sobre la mensualidad M, pago el mismo día del cambio):
  • Mensual: M (sin descuento).
  • Trimestral (3 meses): 5% de descuento → M × 3 × 0.95.
  • Semestral (6 meses): 10% de descuento → M × 6 × 0.90.
  • Anual (12 meses): 16,7% de descuento (pagas 10 meses) → M × 10.
  • Una vez pagado un plan trimestral, semestral o anual, NO se envían facturas mensuales hasta el próximo trimestre, semestre o año.
- Usuarios nuevos (Primer Mes Gratis):
  • Toda empresa nueva tiene 30 días iniciales 100% GRATIS.
  • Si un usuario nuevo solicita de una vez plan trimestral, semestral o anual, conserva su primer mes gratis para estudiar el movimiento real de su negocio, y al finalizar ese mes se le calcula su plan con el descuento correspondiente sobre su consumo promedio.
- Validación de pagos:
  • Nequi / Corresponsal a la cuenta 3116025328: el cliente envía la foto del comprobante a Verónica; se valida automáticamente valor, fecha reciente, destino 3116025328 y código único irrepetible, marcando la factura como PAGADA y enviando el PDF con sello "PAGADO". Si algo está borroso o no coincide, se envía a Johan Calderón para verificación manual.
  • Efectivo: el cliente envía los datos del pago (valor, quién entregó y cuándo); Verónica confirma con Johan Calderón y, si confirma, envía la factura con sello "PAGADO".
`;
