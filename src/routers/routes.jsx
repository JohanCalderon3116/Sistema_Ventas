import { Suspense, lazy } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import { Login } from "../pages/Login";
import { ProtectedRoute } from "../hooks/ProtectedRoute";
import { userAuth } from "../context/AuthContext";
import { Spinner1 } from "../components/moleculas/Spinner1";

const LayoutAutenticado = lazy(() =>
  import("../hooks/Layout").then((m) => ({ default: m.Layout })),
);
const POS = lazy(() =>
  import("../pages/POS").then((m) => ({ default: m.POS })),
);
const Dashboard = lazy(() =>
  import("../pages/Dashboard").then((m) => ({ default: m.Dashboard })),
);
const Inventario = lazy(() =>
  import("../pages/Inventario").then((m) => ({ default: m.Inventario })),
);
const Productos = lazy(() =>
  import("../pages/Productos").then((m) => ({ default: m.Productos })),
);
const Categorias = lazy(() =>
  import("../pages/Categorias").then((m) => ({ default: m.Categorias })),
);
const ClientesProveedores = lazy(() =>
  import("../pages/ClientesProveedores").then((m) => ({
    default: m.ClientesProveedores,
  })),
);
const MetodosPago = lazy(() =>
  import("../pages/MetodosPago").then((m) => ({ default: m.MetodosPago })),
);
const SucursalesCaja = lazy(() =>
  import("../pages/SucursalesCaja").then((m) => ({
    default: m.SucursalesCaja,
  })),
);
const Impresoras = lazy(() =>
  import("../pages/Impresoras").then((m) => ({ default: m.Impresoras })),
);
const Almacenes = lazy(() =>
  import("../pages/Almacenes").then((m) => ({ default: m.Almacenes })),
);
const SerializacionComprobantes = lazy(() =>
  import("../pages/SerializacionComprobantes").then((m) => ({
    default: m.SerializacionComprobantes,
  })),
);
const ConfiguracionTicket = lazy(() =>
  import("../pages/ConfiguracionTicket").then((m) => ({
    default: m.ConfiguracionTicket,
  })),
);
const Usuarios = lazy(() =>
  import("../pages/Usuarios").then((m) => ({ default: m.Usuarios })),
);
const Creditos = lazy(() =>
  import("../pages/Creditos").then((m) => ({ default: m.Creditos })),
);
const MovimientosCaja = lazy(() =>
  import("../pages/MovimientosCaja").then((m) => ({
    default: m.MovimientosCaja,
  })),
);
const MovimientosAnticipos = lazy(() =>
  import("../pages/MovimientosAnticipos").then((m) => ({
    default: m.MovimientosAnticipos,
  })),
);
const Configuraciones = lazy(() =>
  import("../pages/Configuraciones").then((m) => ({
    default: m.Configuraciones,
  })),
);
const Perfil = lazy(() =>
  import("../pages/Perfil").then((m) => ({ default: m.Perfil })),
);
const Empresa = lazy(() =>
  import("../pages/Empresa").then((m) => ({ default: m.Empresa })),
);
const BasicosConfig = lazy(() =>
  import("../components/organismos/EmpresaConfigDesign/BasicosConfig").then(
    (m) => ({ default: m.BasicosConfig }),
  ),
);
const MonedaConfig = lazy(() =>
  import("../components/organismos/EmpresaConfigDesign/MonedaConfig").then(
    (m) => ({ default: m.MonedaConfig }),
  ),
);
const Home = lazy(() =>
  import("../pages/Home").then((m) => ({ default: m.Home })),
);
const PageNot = lazy(() =>
  import("../components/templates/404").then((m) => ({ default: m.PageNot })),
);
const SinPermiso = lazy(() =>
  import("../pages/SinPermiso").then((m) => ({ default: m.SinPermiso })),
);

function Layout({ children }) {
  const { user } = userAuth();
  if (!user) return children;
  return <LayoutAutenticado>{children}</LayoutAutenticado>;
}

export function Myroutes() {
  const location = useLocation();

  return (
    <Suspense fallback={<Spinner1 />}>
      <AnimatePresence mode="wait">
        <Routes location={location} key={location.pathname}>
          <Route
            path="/login"
            element={
              <ProtectedRoute accesby="non-authenticated">
                <Login></Login>
              </ProtectedRoute>
            }
          />
          <Route
            path="/configuracion"
            element={
              <Layout>
                <ProtectedRoute accesby="authenticated">
                  <Configuraciones></Configuraciones>
                </ProtectedRoute>
              </Layout>
            }
          />
          <Route
            path="/miperfil"
            element={
              <Layout>
                <ProtectedRoute accesby="authenticated">
                  <Perfil></Perfil>
                </ProtectedRoute>
              </Layout>
            }
          />
          <Route
            path="/inventario"
            element={
              <Layout>
                <ProtectedRoute accesby="authenticated">
                  <Inventario></Inventario>
                </ProtectedRoute>
              </Layout>
            }
          />
          <Route
            path="/configuracion/categorias"
            element={
              <Layout>
                <ProtectedRoute accesby="authenticated">
                  <Categorias></Categorias>
                </ProtectedRoute>
              </Layout>
            }
          />
          <Route
            path="/configuracion/creditos"
            element={
              <Layout>
                <ProtectedRoute accesby="authenticated">
                  <Creditos></Creditos>
                </ProtectedRoute>
              </Layout>
            }
          />
          <Route
            path="/configuracion/movimientoscaja"
            element={
              <Layout>
                <ProtectedRoute accesby="authenticated">
                  <MovimientosCaja></MovimientosCaja>
                </ProtectedRoute>
              </Layout>
            }
          />
          <Route
            path="/configuracion/movimientosanticipos"
            element={
              <Layout>
                <ProtectedRoute accesby="authenticated">
                  <MovimientosAnticipos></MovimientosAnticipos>
                </ProtectedRoute>
              </Layout>
            }
          />
          <Route
            path="/configuracion/productos"
            element={
              <Layout>
                <ProtectedRoute accesby="authenticated">
                  <Productos></Productos>
                </ProtectedRoute>
              </Layout>
            }
          />
          <Route
            path="/configuracion/empresa"
            element={
              <Layout>
                <ProtectedRoute accesby="authenticated">
                  <Empresa></Empresa>
                </ProtectedRoute>
              </Layout>
            }
          >
            <Route
              index
              element={<Navigate to="empresabasicos"></Navigate>}
            ></Route>
            <Route
              path="empresabasicos"
              element={<BasicosConfig></BasicosConfig>}
            ></Route>
            <Route
              path="monedaconfig"
              element={<MonedaConfig></MonedaConfig>}
            ></Route>
          </Route>
          <Route
            path="/pos"
            element={
              <Layout>
                <ProtectedRoute accesby="authenticated">
                  <POS></POS>
                </ProtectedRoute>
              </Layout>
            }
          />
          <Route
            path="/configuracion/clientes"
            element={
              <Layout>
                <ProtectedRoute accesby="authenticated">
                  <ClientesProveedores></ClientesProveedores>
                </ProtectedRoute>
              </Layout>
            }
          />
          <Route
            path="/configuracion/proveedores"
            element={
              <Layout>
                <ProtectedRoute accesby="authenticated">
                  <ClientesProveedores></ClientesProveedores>
                </ProtectedRoute>
              </Layout>
            }
          />
          <Route
            path="/configuracion/metodospago"
            element={
              <Layout>
                <ProtectedRoute accesby="authenticated">
                  <MetodosPago></MetodosPago>
                </ProtectedRoute>
              </Layout>
            }
          />
          <Route
            path="/configuracion/ticket"
            element={
              <Layout>
                <ProtectedRoute accesby="authenticated">
                  <ConfiguracionTicket></ConfiguracionTicket>
                </ProtectedRoute>
              </Layout>
            }
          />
          <Route
            path="/configuracion/sucursales-cajas"
            element={
              <Layout>
                <ProtectedRoute accesby="authenticated">
                  <SucursalesCaja></SucursalesCaja>
                </ProtectedRoute>
              </Layout>
            }
          />
          <Route
            path="/configuracion/impresoras"
            element={
              <Layout>
                <ProtectedRoute accesby="authenticated">
                  <Impresoras></Impresoras>
                </ProtectedRoute>
              </Layout>
            }
          />
          <Route
            path="/configuracion/serealizacion"
            element={
              <Layout>
                <ProtectedRoute accesby="authenticated">
                  <SerializacionComprobantes></SerializacionComprobantes>
                </ProtectedRoute>
              </Layout>
            }
          />
          <Route
            path="/configuracion/usuarios"
            element={
              <Layout>
                <ProtectedRoute accesby="authenticated">
                  <Usuarios></Usuarios>
                </ProtectedRoute>
              </Layout>
            }
          />
          <Route
            path="/configuracion/almacenes"
            element={
              <Layout>
                <ProtectedRoute accesby="authenticated">
                  <Almacenes></Almacenes>
                </ProtectedRoute>
              </Layout>
            }
          />
          <Route
            path="/"
            element={
              <Layout>
                <ProtectedRoute accesby="authenticated">
                  <Home></Home>
                </ProtectedRoute>
              </Layout>
            }
          />
          <Route
            path="/dashboard"
            element={
              <Layout>
                <ProtectedRoute accesby="authenticated">
                  <Dashboard></Dashboard>
                </ProtectedRoute>
              </Layout>
            }
          />
          <Route
            path="/sin-permiso"
            element={
              <Layout>
                <SinPermiso></SinPermiso>
              </Layout>
            }
          />
          <Route path="*" element={<PageNot></PageNot>}></Route>
        </Routes>
      </AnimatePresence>
    </Suspense>
  );
}
