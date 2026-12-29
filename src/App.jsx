import { Suspense, lazy, useEffect } from "react";
import { ThemeProvider } from "styled-components";
import { AuthContextProvider } from "./context/AuthContext";
import { Dark, Light } from "./styles/themes";
import { GlobalStyles } from "./styles/GlobalStyles";
import { Myroutes } from "./routers/routes";
import { useUsuariosStore } from "./store/UsuariosStore";
import { useThemeStore } from "./store/ThemeStore";
import { AuthGate } from "./hooks/AuthGate";
import { ChristmasProvider } from "./christmas/context/ChristmasProvider";
import { ChristmasGlobalLayer } from "./christmas/components/ChristmasGlobalLayer";

const LimpiezaVentas = lazy(() =>
  import("./hooks/LimpiezaVentas").then((m) => ({ default: m.LimpiezaVentas })),
);

const ReactQueryDevtools = import.meta.env.DEV
  ? lazy(() =>
      import("@tanstack/react-query-devtools").then((m) => ({
        default: m.ReactQueryDevtools,
      })),
    )
  : null;

function App() {
  const { setTheme, themeStyle } = useThemeStore();
  const { datausuarios } = useUsuariosStore();

  useEffect(() => {
    if (datausuarios?.tema) {
      const themeStyle = datausuarios.tema === "light" ? Light : Dark;
      setTheme({
        tema: datausuarios.tema,
        style: themeStyle,
      });
    }
  }, [datausuarios?.tema, setTheme]);

  return (
    <ThemeProvider theme={themeStyle}>
      <ChristmasProvider>
        <AuthContextProvider>
          <GlobalStyles></GlobalStyles>
          {datausuarios?.id && (
            <Suspense fallback={null}>
              <LimpiezaVentas />
            </Suspense>
          )}
          <ChristmasGlobalLayer />
          <AuthGate>
            <Myroutes></Myroutes>
          </AuthGate>
          {ReactQueryDevtools && (
            <Suspense fallback={null}>
              <ReactQueryDevtools initialIsOpen={true}></ReactQueryDevtools>
            </Suspense>
          )}
        </AuthContextProvider>
      </ChristmasProvider>
    </ThemeProvider>
  );
}

export default App;
