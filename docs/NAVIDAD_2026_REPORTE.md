# SoftCreate POS v3.1.2.10 — Edición de Navidad 2026
## Reporte Final de Dirección Artística, Ingeniería Frontend y Control de Calidad

- **Rama de Git:** `feat/navidad-2026`
- **Vigencia automática:** `1 de diciembre de 2026` al `6 de enero de 2027` (`America/Bogota`)
- **Desactivación automática:** `7 de enero de 2027` a las `00:00` (`America/Bogota`) — restauración completa sin residuos
- **Cambios funcionales:** `0%` (estrictamente visual, aislado bajo `src/christmas/` y activos SVG en `public/`)

---

## 1. Comprensión del proyecto y objetivos artísticos

**SoftCreate POS** es un sistema de punto de venta, inventario, dashboard financiero y administración comercial construido sobre **React 19 + Vite 7 + styled-components + Framer Motion + Zustand + Supabase + TanStack Query**, con una estética minimalista y de alto contraste en **Modo Claro** (`#EEEEF0` / `#F7F7F8`) y **Modo Oscuro** (`#050505` / `#0D0D0D`) acentuada con el púrpura corporativo de SoftCreate (`#7C3AED` / `#8B5CF6`).

### Objetivos artísticos alcanzados
1. **Transformación visual de nivel estudio sin invadir la operación:** Crear una edición especial de Navidad 2026 viva, cálida, divertida y detallada que se sienta diseñada específicamente para SoftCreate POS, manteniendo intactos los fondos neutros blanco/negro (nunca pintando la interfaz de verde ni rojo).
2. **Jerarquía operativa estricta:** Máximo protagonismo escénico en pantallas de entrada (`Login` y `Home`), micro-ilustraciones personalizadas en `Configuración`, `Inventarios`, `Dashboard`, `Mi Perfil` y módulos administrativos, y **prioridad operativa absoluta en el Terminal POS** (encantador en estado vacío y libre de distracciones al facturar).
3. **Identidad cultural colombiana:** Integrar las 10 etapas del calendario festivo colombiano (`Preparación`, `Día de Velitas`, `Taller Navideño`, `Novenas de Aguinaldos` con pesebre, maracas, natilla y buñuelos, `Nochebuena` y tributo respetuoso al Niño Dios, `Navidad`, `Día de los Inocentes`, `Fin de Año`, `Año Nuevo 2027` y `Reyes Magos`).
4. **Cero impacto funcional y auto-restauración:** Ninguna modificación a lógica de negocio, backend, Supabase, autenticación, roles, ventas, cálculos, rutas, formularios, atajos de teclado, impresión, breakpoints ni configuración estática PWA (`index.html`).

---

## 2. Investigación y decisiones técnicas de animación

### Estándar visual investigado (Estilo Duolingo / Rive 2D)
Se estudió el lenguaje gráfico y el pipeline de animación vectorial de Duolingo (Rive state machines) y *Dumb Ways to Die* para replicar sus fundamentos en React + SVG:
- **Geometría limpia y sombreado 2-tono:** Siluetas redondeadas, volúmenes cel-shaded (lado iluminado + sombra suave), ojos en píldora con esclerótica blanca, pupila oscura y destello specular (*catchlight*), mejillas sonrosadas y proporciones expresivas sin anatomía deforme.
- **Principios de animación aplicados:**
  - *Anticipación* (compresión previa antes de saltar, abrir cajas o lanzar bolas de nieve).
  - *Squash & stretch* orgánico en saltos, aterrizajes, rebotes de regalos y pasos.
  - *Spring physics* configurables (`SPRING_BOUNCY`, `SPRING_SNAPPY`, `SPRING_SECONDARY`) para aceleración y desaceleración con ligero *overshoot* natural.
  - *Movimiento secundario* con desfase temporal en borlas, bufandas, barba, cintas, campanas y regalos apilados.
  - *Parpadeo natural* (`useNaturalBlink`), *mirada orgánica* (`useEyeGaze`) y *sincronización labial procedural con 6 visemas* (`VisemeMouth`) para diálogos reales de Papá Noel.
  - *Ritmo pausado y legible:* Cadencias calibradas para que cada gesto, gag y trayectoria pueda apreciarse claramente sin velocidad frenética.

### Tecnología elegida y justificación
| Capa | Tecnología elegida | Justificación |
| :--- | :--- | :--- |
| **Personajes, vehículos e íconos articulados** | **SVG vectorial jerárquico + Framer Motion** (ya instalado en `package.json`, `0` dependencias nuevas) | Nitidez perfecta en pantallas Retina/4K, peso reducido, control de huesos padre/hijo (`<g transform>` estático + `<motion.g>` animado), cero stickers estáticos de IA y cero emojis gigantes. |
| **Nieve multicapa ambiental** | **Canvas 2D con sprites pre-renderizados en memoria (offscreen canvases)** | 60 fps fluidos con 3 planos de paralaje, ráfagas suaves de viento, adaptación de partículas según la fecha colombiana (destellos de velitas, estrellas de Reyes/Año Nuevo, confeti de Inocentes) y atenuación automática en la zona central de lectura. |
| **Orquestación de historias** | **`ChristmasStoryDirector` (máquina de estados decorativa)** | Garantiza como máximo **1 historia grande activa a la vez**, intervalos de descanso variables, ausencia de repeticiones consecutivas, selección contextual por tema (día/noche) y fase colombiana, y limpieza automática al cambiar de ruta. |
| **Estado y rendimiento** | **Zustand (`useChristmasStore`) + React Context (`ChristmasProvider`)** | Desacoplamiento total del negocio, pausa inmediata con Page Visibility API (`document.hidden`), soporte reactivo para `prefers-reduced-motion`, clasificación de hardware (`high`/`medium`/`low`) y supresión total de decoraciones en `@media print`. |

---

## 3. Identidad visual

### Nuevos logos navideños vectoriales (transparentes, sin modificar originales)
Se conservaron intactos los SVG originales en `public/` y se crearon **4 activos vectoriales navideños dedicados**:
- `public/SoftCreate POS icon navidad.svg` — Ícono corporativo con gorro de Papá Noel volumétrico, escarcha, muérdago y destellos dorados (usado en `Sidebar`, `MenuMovil` y `HeaderPos`).
- `public/SoftCreate POS full navidad.svg` — Logo completo para **Modo Claro**.
- `public/SoftCreate POS full dark navidad.svg` — Logo completo para **Modo Oscuro** (usados en `LoginTemplate` y `LandingPagesWelcome`).
- `public/SoftCreate POS favicon navidad.svg` — Favicon optimizado para `16×16 px` / `32×32 px` en pestañas del navegador, inyectado dinámicamente en tiempo de ejecución desde `ChristmasProvider.jsx` sobre `<link rel="icon">` sin modificar `index.html`, restaurando automáticamente `/SoftCreate POS favicon.svg` fuera de temporada.

### Versión visual en Login y renovación del Home
- **Login (`Footer.jsx` con `isLogin` + `ChristmasLoginBadge.jsx`):** Muestra exclusivamente durante la temporada la etiqueta `SoftCreate POS v3.1.2.10 — Navidad 2026` y el badge dinámico con la fase colombiana activa. Fuera de temporada restaura `SoftCreate POS v: 2..0.0.2.9`.
- **Home (`LandingPagesWelcome.jsx`):** Incorpora `HomeChristmasBanner` (saludo contextual por fase + escena colombiana en vivo) y `HomeChristmasHeroStage` (protagonizada por el Robot de SoftCreate abriendo su caja de regalo con gorro de Navidad junto a cameos orquestados y las celebraciones colombianas) preservando el 100% de botones, accesos rápidos y tarjetas de sesión sobre los fondos neutros blanco/negro originales.

---

## 4. Biblioteca de animaciones

### Personajes principales articulados (`src/christmas/characters/`)
1. **Papá Noel (`SantaCharacter.jsx`):** Estados `idle`, `walk`, `climb`, `sit`, `wave`, `surprise`, `talk` (con 6 visemas reales y burbujas navideñas), barba y borla con movimiento secundario.
2. **Duende del Taller (`ElfCharacter.jsx`):** Estados `idle`, `walk`, `carryGift`, `trip` (trote → tropiezo → caída cómica → estrellas mareadas → recuperación), `repairLights` (inspección → reparación → encendido con celebración), `sleep` (siesta con `Zzz`).
3. **Muñeco de Nieve (`SnowmanCharacter.jsx`):** Estados `idle`, `wave` (saludo levantando el sombrero), `loseNose` (inhalación → estornudo → nariz zanahoria disparada → mirada sorprendida → rebote de vuelta), `meltRebuild` (derretimiento en charco helado y reconstrucción con destellos).
4. **Pingüino Invernal (`PenguinCharacter.jsx`):** Estados `idle`, `waddle`, `skate` (patinaje con cuchillas y estelas de hielo), `trip` (deslizamiento cómico), `celebrate` (salto con *squash & stretch*).
5. **Niños Invernales (`WinterKidCharacter.jsx` + `SnowballFightDuo`):** 2 variantes (Mateo con gorro tejido y Sofía con orejeras) ejecutando la coreografía completa de 7 tiempos en guerra de bolas de nieve (agacharse → compactar nieve → impulso → lanzamiento parabólico real → impacto con explosión de nieve → reacción → turno contrario).
6. **Robot SoftCreate (`SoftCreateRobotCharacter.jsx`):** Mascota protagonista oficial con casco perlado cel-shaded 2-tono, visor OLED con expresiones dinámicas (`normal`, `happy`, `winkCheer`, `star`, `curious` + mejillas holográficas), propulsores de plasma cian-violeta animados, núcleo de circuito SoftCreate pulsante y gorro de Papá Noel de felpa. Estados: `idle`, `wave`, `hoverFly`, `celebrate`, `checkoutCheer`, `peek` y `giftStory` (historia propia desempaquetando su regalo y colocándose el gorro).
7. **Trineo de Papá Noel (`SantaSleighVehicle.jsx`):** Rodolfo (nariz roja pulsante) + renos galopando con desfase, riendas doradas flexibles, saco rebotando, Santa saludando y regalos girando al caer — ahora volando de lado a lado a ancho completo de pantalla (`-380px → 105vw`) por cielo despejado encima de las tarjetas en Login y todas las páginas.

### Objetos vivos (`src/christmas/characters/objects/LivingHolidayObjects.jsx`)
`LivingChristmasTree`, `LivingGiftBox`, `LivingChristmasTrain`, `LivingBells`, `LivingVelitasLantern`, `LivingHotCocoa`, `LivingShootingStar`, `LivingFireworks` + luces arquitectónicas de vidrio sin distorsión (`ChristmasGarland.jsx`) y nieve derritiéndose en bordes de tarjetas (`ChristmasSnowMelt.jsx`).

### Diferencias Día (Modo Claro) vs Noche (Modo Oscuro)
- **Modo Oscuro (Noche):** Cielo nocturno con luna creciente y estrellas, trineo de Papá Noel surcando el cielo con caída de regalos, estrellas fugaces, fuegos artificiales en Fin de Año/Año Nuevo, duendes reparando luces o descansando, campanas y muñeco de nieve saludando al trineo — alineados simétricamente al mismo nivel base sobre el aviso de página segura.
- **Modo Claro (Día):** Guerra completa de bolas de nieve entre Mateo y Sofía, pingüino patinando sobre hielo, comedia de nariz del muñeco de nieve, duende cargando regalos y tren navideño recorriendo el escenario del Home.

### Calendario Colombiano (`src/christmas/config/christmasCalendar.js` + `ColombiaCelebrationScenes.jsx`)
| Fechas (`America/Bogota`) | Fase (`phaseId`) | Escena y ambientación especial |
| :--- | :--- | :--- |
| **1–6 dic** | `preparacion` | Duendes instalando luces y decorando el árbol. |
| **7–8 dic** | `velitas` | Día de Velitas: farolitos colgantes, fila de velitas multicolores con llamas orgánicas y brillo cálido dorado. |
| **9–15 dic** | `taller` | Taller navideño a todo ritmo con banco de juguetes, engranaje y tren de regalos. |
| **16–24 dic** | `novenas` | Novenas de Aguinaldos: pesebre estilizado con Estrella de Belén, maraca, notas musicales, natilla humeante y buñuelos dorados. |
| **24 dic** | `nochebuena` | Protagonismo del trineo de Santa y homenaje respetuoso al Niño Dios con aura dorada y regalos. |
| **25 dic** | `navidad` | Caja de regalo abriéndose con destellos y personajes saltando celebrando. |
| **28 dic** | `inocentes` | Broma estrictamente visual: regalo travieso del que salta un muñeco con resorte y globo *"¡Inocente!"* sin alterar datos ni botones. |
| **31 dic** | `findeano` | Reloj acercándose a las `12:00`, personajes celebrando y fuegos artificiales en zonas seguras. |
| **1 ene** | `anonuevo` | Crest festivo animado *"¡BIENVENIDO 2027!"* con destellos y fuegos artificiales. |
| **2–6 ene** | `reyes` | Melchor, Gaspar y Baltasar avanzando en camellos articulados siguiendo la Estrella de Belén con regalos. |
| **7 ene+** | `off` | Desactivación total automática y retorno al SoftCreate POS original. |

### Cómo previsualizar cada fecha (exclusivamente en entorno de desarrollo `npm run dev`)
Por seguridad de producción, **ningún panel ni parámetro de pruebas está activo en builds de producción (`import.meta.env.PROD`)**. En desarrollo local (`localhost:5173`), pueden usarse parámetros URL sin mostrar botones fijos:
- Por fase: `?christmasPreview=velitas` (`preparacion`, `velitas`, `taller`, `novenas`, `nochebuena`, `navidad`, `inocentes`, `findeano`, `anonuevo`, `reyes`, `off`, `real`).
- Por fecha exacta: `?christmasDate=2026-12-07`, `?christmasDate=2026-12-20`, `?christmasDate=2027-01-06`, o prueba fuera de temporada `?christmasDate=2027-01-07`.
- Panel interactivo temporal (solo dev): `?christmasDev=1`.
- Galería de personajes (solo dev): `?christmasShowcase=1`.

---

## 5. Cambios por página

| Página / Módulo | Personalización visual implementada |
| :--- | :--- |
| **Login (`/login`)** | Luces superiores de vidrio sin estiramiento (`ChristmasGarland`), nieve cayendo y derritiéndose en la tarjeta (`ChristmasSnowMelt`), Papá Noel subiendo, sentándose, saludando y hablando con visemas (`LoginSantaPerch`), recorridos a pantalla completa sin recortes del Trineo de Santa (cielo superior), Robot SoftCreate (`hoverFly`), Duende cargando regalo y Pingüino patinando (`LoginChristmasStage`), flancos simétricos claro/oscuro anclados justo encima del aviso de página segura (`LoginCardFlanks`), identidad por rol en tarjetas y paneles (`ProfileRoleScene`), logo navideño y versión `SoftCreate POS v3.1.2.10 — Navidad 2026`. |
| **Home (`/`)** | Banner festivo contextual (`HomeChristmasBanner`) con **contador regresivo animado en vivo** hacia el próximo cambio de fecha del calendario colombiano (`HomeChristmasCountdown`: dígitos con efecto *flip-roll*, reloj despertador animado, barra de progreso luminosa y cambio progresivo de colores y ritmo en 5 niveles de urgencia: violeta → esmeralda → ámbar → naranja/rojo → rojo carmesí/oro), escenario hero animado con el Robot SoftCreate mejorado y escenas colombianas (`HomeChristmasHeroStage`), nieve en tarjetas (`ChristmasSnowMelt`) y capa ambiental a pantalla completa (`ChristmasAmbientWorldLayer`). |
| **Sidebar y Menú Móvil** | Logo ícono navideño, escarcha y micro-luces en el borde superior (`SidebarChristmasTop`) y pequeño personaje Duolingo (duende/pingüino) asomándose ocasionalmente en la base (`SidebarChristmasPeek`) sin cambiar ancho (`88px`/`260px`) ni scroll. |
| **Dashboard (`/dashboard`)** | Mascota Robot SoftCreate (`checkoutCheer`) con gorro, árbol y regalo dentro de `GreetingCard` (`DashboardWorkshopAccent`) y estados vacíos ilustrados con personajes articulados completos (`ElfCharacter` en `Top 5` y `PenguinCharacter` en `Top 10 PMV` mediante `DashboardEmptyHolidayScene`). Cifras, tarjetas, gráficos Recharts y filtros 100% libres. |
| **Terminal POS (`/pos`)** | Estado vacío animado con `ElfCharacter` articulado junto a caja registradora festiva 2-tono (`PosChristmasEmptyState`). Al insertar productos en venta activa (`items.length > 0`), aparece `PosChristmasActiveAccent` (Robot SoftCreate animando discretamente al pie del área libre del carrito sin tapar filas ni totales) y la nieve global se suprime para máxima legibilidad operativa. |
| **Modales y Formularios (22 vistas)** | Nuevo sistema `ModalChristmasPerch.jsx` (`ModalChristmasCardShell`, `ModalChristmasOverlayBanner` y `CardSnowMeltCap`) que añade nieve derritiéndose en el borde superior y un personaje articulado distinto posado encima (sin recorte por `overflow`) en: **Cobro (`PantallaCobro`/`IngresoCobro` → Robot)**, **Cierre de Caja (`PantallaCierreCaja` → Santa + nieve en tablas)**, **Conteo de Caja (`PantallaConteoCaja` → Muñeco de nieve)**, **Ingresar / Retirar Dinero (`PantallaIngresoSalidaDinero` → Duende / Sofía)**, **Abonar Crédito (`PantallaAbonoCredito` → Pingüino)**, **Apertura de Caja (`PantallaAperturaCaja` → Mateo)**, **Selección de Almacén (`SelectAlmacen` → Duende)**, los **12 formularios `Registrar*`** (`Inventario`, `Productos`, `Categorías`, `Clientes/Proveedores`, `Métodos de Pago`, `Usuarios`, `Créditos`, `Fiado`, `Almacén`, `Caja`, `Sucursal`, `Serialización`) y los 3 modales de **Historial/Tickets**. |
| **Inventarios (`/inventario`)** | Encabezado de almacén navideño estilo Duolingo con estantería iluminada y duende empujando carrito de regalos con ruedas girando (`InventoryWarehouseAccent`), más estado vacío ilustrado (`InventoryEmptyWarehouse`) y modal `RegistrarInventario` con nieve y Duende posado. |
| **Configuración (`/configuracion`)** | 15 micro-ilustraciones animadas estilo Duolingo con movimiento único por módulo (`ConfigModuleHolidayIcons.jsx`): Proveedores (camión express con faro y ruedas girando), Sucursales/Cajas (tienditas con árbol en vitrina y luces), Métodos de pago (tarjetas con brillo holográfico y ondas NFC), Almacenes (estantería con duende saludando), Categorías (regalos rebotando con *squash & stretch*), Productos (caja con tapa de resorte y rayos), Empresa (torres iluminadas con nieve), Clientes (dos personajes Duolingo saludándose), Usuarios (trío expresivo con parpadeo), Ticket, Impresoras, Serialización, Créditos y Movimientos de Caja. |
| **Mi Perfil (`/miperfil`)** | Nieve en el borde de la tarjeta, marco exterior navideño con muérdago rodeando por fuera la foto `80×80` sin tocar la imagen ni el botón de edición (`ProfileAvatarHolidayFrame`) y duende asomándose sobre el borde superior derecho (`ProfilePeekingCharacter`). |
| **Rutas restantes** | Acentos calibrados (`PageHeaderHolidayBadge`, `SectionHolidayEmblem`, `UtilityPageHolidayCompanion`) en `Productos`, `Categorías`, `Clientes`, `Proveedores`, `Métodos de Pago`, `Almacenes`, `Sucursales/Cajas`, `Usuarios`, `Empresa`, `Impresoras`, `Ticket`, `Créditos`, `Movimientos de Caja`, `Serialización`, `SinPermiso` y `404`. |
| **Capa ambiental a pantalla completa** | `ChristmasAmbientWorldLayer.jsx` (solo en escritorio `>= 960px`, excluida de `/login` y `/pos`, `pointer-events: none`): todo el elenco recorre la pantalla de extremo a extremo (Robot SoftCreate volando con propulsores, Papá Noel repartiendo regalos, Trineo de Santa por el cielo superior, Duende con regalos, Pingüino patinando, Muñeco de nieve, Niños en guerra de nieve y cameos del calendario colombiano). |

---

## 6. Cambios técnicos

### Dependencias añadidas
- **Ninguna (`0` paquetes añadidos).** `package.json` y `package-lock.json` permanecen sin cambios.

### Arquitectura modular creada (`src/christmas/` — 48 archivos) y activos (`public/` — 4 SVG)
- **Activos nuevos en `public/`:**
  - `public/SoftCreate POS icon navidad.svg`
  - `public/SoftCreate POS full navidad.svg`
  - `public/SoftCreate POS full dark navidad.svg`
  - `public/SoftCreate POS favicon navidad.svg`
- **Núcleo (`src/christmas/`):**
  - `config/christmasCalendar.js`, `store/useChristmasStore.js`, `context/ChristmasContext.js`, `context/ChristmasProvider.jsx`, `styles/christmasTokens.js`, `utils/christmasPerformance.js`, `index.js`
- **Componentes base (`src/christmas/components/`):**
  - `ChristmasLogo.jsx`, `ChristmasLoginBadge.jsx`, `ChristmasSnow.jsx`, `ChristmasSnowMelt.jsx`, `ChristmasGlobalLayer.jsx`, `ChristmasDevBar.jsx` *(estrictamente solo DEV)*, `ChristmasToggle.jsx` *(inactivo por solicitud explícita de retirar botón de desactivación)*
- **Personajes y rigging (`src/christmas/characters/`):**
  - `rig/motionPhysics.js`, `rig/useCharacterRig.js`, `rig/CharacterPrimitives.jsx`, `rig/characterStates.js`
  - `SantaCharacter.jsx`, `ElfCharacter.jsx`, `SnowmanCharacter.jsx`, `PenguinCharacter.jsx`, `WinterKidCharacter.jsx`, `SoftCreateRobotCharacter.jsx`, `SantaSleighVehicle.jsx`, `objects/LivingHolidayObjects.jsx`, `ChristmasShowcase.jsx` *(solo DEV)*, `index.js`
- **Escenas y personalización por página/modales (`src/christmas/scenes/`):**
  - `ChristmasStoryDirector.js`, `ChristmasGarland.jsx`, `LoginSantaPerch.jsx`, `LoginChristmasStage.jsx`, `loginStoryStore.js`, `ProfileRoleScene.jsx`, `HomeChristmasBanner.jsx`, `HomeChristmasCountdown.jsx`, `HomeChristmasHeroStage.jsx`, `ColombiaCelebrationScenes.jsx`, `ChristmasAmbientWorldLayer.jsx`, `ModalChristmasPerch.jsx`, `index.js`
  - `pages/SidebarChristmasAccent.jsx`, `pages/DashboardChristmasAccent.jsx`, `pages/PosChristmasEmptyState.jsx`, `pages/InventoryChristmasHeader.jsx`, `pages/ConfigModuleHolidayIcons.jsx`, `pages/ProfileChristmasDecor.jsx`, `pages/ChristmasPageAccent.jsx`

### Archivos existentes modificados (52 archivos — montajes estrictamente visuales)
- **Layout, Entrada, Dashboard, POS y Templates (30 archivos):** `src/App.jsx`, `src/components/organismos/Footer.jsx`, `src/components/organismos/LandingPages/LandingPagesWelcome.jsx`, `src/components/organismos/LoginDesing/CardModos.jsx`, `src/components/organismos/POSDesing/AreaDetalleventaPos.jsx`, `src/components/organismos/POSDesing/HeaderPos.jsx`, `src/components/organismos/sidebar/sidebar/Sidebar.jsx`, `src/components/organismos/sidebar/sidebar/MenuMovil.jsx`, `src/components/organismos/DashboardDesign/DashboardHeader.jsx`, `src/components/organismos/DashboardDesign/ChartProductosTop5.jsx`, `src/components/organismos/DashboardDesign/CardMovimientosProductosTopMonto.jsx`, `src/components/templates/LoginTemplate.jsx`, `src/components/templates/ConfiguracionesTemplate.jsx`, `src/components/templates/ProductosTemplate.jsx`, `src/components/templates/CategoriasTemplate.jsx`, `src/components/templates/ClientesProveedoresTemplate.jsx`, `src/components/templates/MetodosPagoTemplate.jsx`, `src/components/templates/AlmacenesTemplate.jsx`, `src/components/templates/SucursalesCajaTemplate.jsx`, `src/components/templates/UsuariosTemplate.jsx`, `src/components/templates/EmpresaTemplate.jsx`, `src/components/templates/ImpresorasTemplate.jsx`, `src/components/templates/CreditosTemplate.jsx`, `src/components/templates/MovimientosCajaTemplate.jsx`, `src/components/templates/SerealizacionesTemplate.jsx`, `src/components/templates/404.jsx`, `src/pages/Inventario.jsx`, `src/pages/Perfil.jsx`, `src/pages/ConfiguracionTicket.jsx`, `src/pages/SinPermiso.jsx`.
- **Modales POS, Formularios CRUD y Tickets (22 archivos — devuelven hijos sin envoltorio fuera de temporada):** `PantallaCobro.jsx`, `SelectAlmacen.jsx`, `PantallaCierreCaja.jsx`, `PantallaConteoCaja.jsx`, `PantallaIngresoSalidaDinero.jsx`, `PantallaAbonoCredito.jsx`, `PantallaAperturaCaja.jsx`, `RegistrarInventario.jsx`, `RegistrarProductos.jsx`, `RegistrarCategorias.jsx`, `RegistrarClientesProveedores.jsx`, `RegistrarMetodosPago.jsx`, `RegistrarUsuarios.jsx`, `RegistrarCreditos.jsx`, `RegistrarmovimientocreditoVenta.jsx`, `RegistrarAlmacen.jsx`, `RegistrarCaja.jsx`, `RegistrarSucursal.jsx`, `RegistrarSerializacion.jsx`, `HistorialCreditoModal.jsx`, `TicketModal.jsx`, `TicketModalCredito.jsx`.

---

## 7. Pruebas realizadas en navegador y compilación

### Build, lint y pruebas automatizadas
- **ESLint (`npx eslint src/christmas --quiet`):** `0` errores (`exit code 0`).
- **Build de producción (`npm run build`):** Exitoso (`vite build` transformó `3897` módulos sin errores; `ChristmasDevBar` y `ChristmasShowcase` excluidos mediante guardas `import.meta.env.DEV`).
- **Pruebas unitarias existentes del proyecto:** El proyecto no cuenta con un script `npm test` configurado en `package.json`; en su lugar se ejecutó una batería de **16 pruebas de fronteras de calendario** en Node sobre `src/christmas/config/christmasCalendar.js` (`2026-11-30` → `off`, todas las 10 fases entre `2026-12-01` y `2027-01-06`, y `2027-01-07` / `2027-01-15` → `off`), obteniendo **`16/16 PASS`**.

### Verificación en navegador (`http://localhost:5173`) con perfil Invitado
- **Resoluciones auditadas en Modo Claro y Modo Oscuro:**
  - **Escritorio (`1440×900` y `1366×820`):** `/login`, `/`, `/dashboard`, `/pos` (vacío y con venta activa de prueba limpiada después), `/inventario`, `/configuracion` (13 tarjetas visibles), `/miperfil`, subrutas administrativas y modales interactivos (`RegistrarInventario`, `RegistrarProductos`, `PantallaCobro`/`IngresoCobro`, `PantallaCierreCaja`, `PantallaConteoCaja`, `Ingresar dinero`, `Retirar dinero`, `Abonar Crédito`) — `0` desbordamientos horizontales (`scrollWidth <= innerWidth`), `0` errores navideños en consola.
  - **Tablet (`768×1024`):** `/`, `/configuracion`, `/pos` — `0` scroll horizontal, `ChristmasAmbientWorldLayer` oculto correctamente `< 960px`.
  - **Móvil (`390×844`):** `/` (claro/oscuro) y `/configuracion` — `0` scroll horizontal, menú hamburguesa despejado y flancos laterales del Login ocultos limpiamente `< 1080px`.
- **Fechas del calendario colombiano verificadas visualmente:** `Preparación`, `Velitas`, `Novenas`, `Nochebuena`, `Inocentes`, `Fin de Año`, `Año Nuevo 2027`, `Reyes Magos` y `2027-01-07` (fuera de temporada).
- **Favicon dinámico verificado:** `link[rel="icon"]` cambia a `"/SoftCreate POS favicon navidad.svg"` en temporada y regresa automáticamente a `"/SoftCreate POS favicon.svg"` en `2027-01-07`.
- **Errores y detalles visuales detectados y corregidos durante QA:**
  1. Se corrigió el atributo `transform` sobrescrito por Framer Motion en SVG separando `<g transform>` estático del `<motion.g>` hijo.
  2. Se eliminaron `height="auto"` en `<svg>` y valores iniciales indefinidos de `d` en `<motion.path>` (0 errores SVG en consola).
  3. Se reconstruyó `ChristmasGarland.jsx` para eliminar estiramiento ovalado en pantallas anchas y reemplazar la cinta verde por bombillos de vidrio `1:1` sobre cable catenario fino.
  4. Se corrigió el reinicio prematuro de temporizadores en `ChristmasStoryDirector.js` (dependencia de arreglo en línea `restRangeMs` reemplazada por números primitivos `minRestMs`/`maxRestMs`), logrando recorridos fluidos completos de extremo a extremo del Trineo de Santa, Robot SoftCreate, Duende y Pingüino en Login y en todas las páginas.
  5. Se alinearon simétricamente los flancos del Login en modo claro y oscuro justo encima del aviso de página segura y se desacopló el carril del duende para no comprimir el árbol ni la taza de chocolate.
  6. Se cambió el marco del avatar en `Mi Perfil` de círculo a cuadrado redondeado exterior para no tocar las esquinas de la foto `80×80`.
  7. Se reconstruyeron `DashboardHeader`, `Top 5`, `Top 10 PMV` y `POS` (vacío + venta activa) usando los personajes articulados completos (`SoftCreateRobotCharacter`, `ElfCharacter`, `PenguinCharacter`) y se ajustó la nieve de `ModalChristmasCardShell` para calzar al ras de los bordes redondeados sin recorte ni voladizos.
  8. Se elevó el dibujo y animación de los 15 íconos de `Configuración`, `Inventarios`, `Dashboard`, `POS`, `Sidebar` y `Mi Perfil` al estándar Duolingo y se verificó `0` residuos en modales y páginas tras el `6 de enero de 2027`.

---

## 8. Verificación de seguridad funcional (`git diff` y prueba post 6 de enero)

### Auditoría real de `git diff`
- **`0` archivos modificados** en `index.html`, `package.json`, `src/supabase/`, `src/store/`, `src/tanstack/`, `src/routers/`, `src/reports/`, `src/context/AuthContext.jsx`, `src/styles/breakpoints.jsx`, `src/styles/themes.jsx` ni `whatsapp-service/`.
- Los 52 archivos modificados únicamente agregan importaciones y montaje de capas decorativas `pointer-events: none` / `aria-hidden="true"` desde `src/christmas/` (y `ModalChristmasCardShell` devuelve exactamente `<>{children}</>` sin envoltorio cuando `isChristmasActive === false`).
- El único estado reactivo añadido en `AreaDetalleventaPos.jsx` (`setPosActiveSale`) es de solo lectura sobre `items?.length > 0` para apagar la nieve durante facturación activa sin alterar ningún evento ni cálculo de venta.
- `ChristmasDevBar` y `ChristmasShowcase` están protegidos con `import.meta.env.DEV` (nunca se muestran en producción ni por defecto en desarrollo).

### Prueba de restauración automática post 6 de enero (`?christmasDate=2027-01-07`)
Verificada en navegador en `/configuracion?christmasDate=2027-01-07`, `/?christmasDate=2027-01-07` y `/inventario?christmasDate=2027-01-07` (con modal `RegistrarInventario` abierto):
- `link[rel="icon"]` restaurado a `"/SoftCreate POS favicon.svg"`.
- Conteo en DOM = `0` para: `[data-christmas-home-banner]`, `[data-christmas-home-stage]`, `[data-christmas-snow]`, `[data-christmas-sidebar-top]`, `[data-christmas-ambient-world]`, `[data-christmas-config-icon]`, `[data-christmas-modal-shell]`, `[data-christmas-snowmelt]` y `[data-christmas-dev-bar]`.
- Todos los logos visibles, las 13 tarjetas de Configuración y los modales regresaron al SoftCreate POS original (`anyNavidadInImgSrc = false`) con `0` errores de consola.

---

## 9. Limitaciones y mejoras futuras (reporte honesto)

1. **Rutas con restricción o estado condicional en el perfil Invitado:**
   - `/configuracion/impresoras` redirigió automáticamente a `/sin-permiso` bajo el perfil invitado (se validó la pantalla *"Acceso Restringido"* sin alterar permisos; la vista activa de impresoras térmicas solo fue validada en código y compilación).
   - `/configuracion/serealizacion` mostró el modal preexistente de caja cerrada (`AbrirCajaSerealizacion`) bajo la sesión de pruebas sin caja abierta en ese flujo; el encabezado navideño de `SerealizacionesTemplate` se activa una vez abierta la caja.
2. **Botón de desactivación para usuario final:**
   - Por instrucción explícita en Fase 2 (*"quita el botón para desactivar el modo Navidad, que este se ejecute"*), el interruptor de usuario (`ChristmasToggle.jsx`) se retiró de la interfaz visible y la edición se gobierna automáticamente por el calendario `America/Bogota` (`2026-12-01` al `2027-01-06`). Si en el futuro deseas volver a exponer un interruptor opcional en `Mi Perfil` o `Sidebar`, el componente ya existe aislado en `src/christmas/components/ChristmasToggle.jsx`.
3. **Verificación de `prefers-reduced-motion` en navegador automatizado:**
   - La escucha dinámica de `(prefers-reduced-motion: reduce)` y `visibilitychange` está implementada y auditada en `ChristmasProvider.jsx`, `ChristmasSnow.jsx`, `ChristmasAmbientWorldLayer.jsx` y `ChristmasStoryDirector.js`, pero el entorno `webview_browser` de QA automatizado no soporta `page.emulateMedia({ reducedMotion: 'reduce' })`, por lo que se recomienda comprobarla manualmente desde DevTools (`Rendering > Emulate CSS media feature prefers-reduced-motion: reduce`) si se desea una verificación adicional en escritorio.
4. **Advertencias preexistentes ajenas a la edición navideña (no modificadas por la regla de 0% cambios funcionales):**
   - En `/pos` existe una petición previa `GET .../stock?...&id_producto=eq.undefined` (`HTTP 400`) y advertencias previas de React (`class`, `stateMetodosPago`, `isOpen`, `isActive`, `isPositive`, `isNeutral`, y anidación de tablas) pertenecientes al código base original.
5. **Mejoras futuras opcionales:**
   - Incorporar efectos sonoros navideños opcionales (mutados por defecto y activables por usuario) para transiciones de Nochebuena/Fin de Año.
   - Reutilizar la arquitectura aislada `src/christmas/` como motor estacional multi-temporada para futuras ediciones especiales de SoftCreate POS (por ejemplo, Amor y Amistad o Aniversario).
