import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { useChristmasStore } from "../store/useChristmasStore";
import { ChristmasSnow } from "./ChristmasSnow";
import { ChristmasDevBar } from "./ChristmasDevBar";
import { ChristmasShowcase } from "../characters/ChristmasShowcase";
import { ChristmasAmbientWorldLayer } from "../scenes/ChristmasAmbientWorldLayer";

/**
 * Global purely-decorative mount placed inside Router context.
 * - Keeps URL query ?christmasPreview=... & ?christmasShowcase=1 synced
 * - Renders route-aware ambient ChristmasSnow for authenticated pages
 *   (Login renders its own z-index:1 ChristmasSnow behind .card inside LoginTemplate)
 * - Renders the collapsible dev-only ChristmasDevBar and ?christmasShowcase=1 gallery
 */
export function ChristmasGlobalLayer() {
  const location = useLocation();
  const syncFromUrlSearch = useChristmasStore((s) => s.syncFromUrlSearch);

  useEffect(() => {
    if (location.search) {
      syncFromUrlSearch(location.search);
    }
  }, [location.search, syncFromUrlSearch]);

  const isLoginRoute = location.pathname.startsWith("/login");

  return (
    <>
      {!isLoginRoute && <ChristmasSnow />}
      {!isLoginRoute && <ChristmasAmbientWorldLayer />}
      {import.meta.env.DEV && <ChristmasShowcase />}
      {import.meta.env.DEV && <ChristmasDevBar />}
    </>
  );
}
