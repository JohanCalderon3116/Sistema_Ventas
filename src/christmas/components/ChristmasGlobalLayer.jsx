import { Suspense, lazy, useEffect } from "react";
import { useLocation } from "react-router-dom";
import { useChristmasStore } from "../store/useChristmasStore";
import { useChristmas } from "../context/ChristmasContext";

const ChristmasSnow = lazy(() =>
  import("./ChristmasSnow").then((m) => ({ default: m.ChristmasSnow })),
);
const ChristmasAmbientWorldLayer = lazy(() =>
  import("../scenes/ChristmasAmbientWorldLayer").then((m) => ({
    default: m.ChristmasAmbientWorldLayer,
  })),
);
const ChristmasDevBar = import.meta.env.DEV
  ? lazy(() =>
      import("./ChristmasDevBar").then((m) => ({ default: m.ChristmasDevBar })),
    )
  : null;
const ChristmasShowcase = import.meta.env.DEV
  ? lazy(() =>
      import("../characters/ChristmasShowcase").then((m) => ({
        default: m.ChristmasShowcase,
      })),
    )
  : null;

export function ChristmasGlobalLayer() {
  const location = useLocation();
  const syncFromUrlSearch = useChristmasStore((s) => s.syncFromUrlSearch);
  const { isChristmasActive } = useChristmas();

  useEffect(() => {
    if (location.search) {
      syncFromUrlSearch(location.search);
    }
  }, [location.search, syncFromUrlSearch]);

  const isLoginRoute = location.pathname.startsWith("/login");
  const showAmbientLayers = !isLoginRoute && isChristmasActive;

  return (
    <Suspense fallback={null}>
      {showAmbientLayers && <ChristmasSnow />}
      {showAmbientLayers && <ChristmasAmbientWorldLayer />}
      {ChristmasShowcase && <ChristmasShowcase />}
      {ChristmasDevBar && <ChristmasDevBar />}
    </Suspense>
  );
}
