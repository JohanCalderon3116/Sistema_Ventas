import { useEffect } from "react";
import styled from "styled-components";
import { motion, AnimatePresence } from "framer-motion";
import { userAuth } from "../context/AuthContext";
import { useAuthStore } from "../store/AuthStore";
import { Spinner1 } from "../components/moleculas/Spinner1";

const TIEMPO_MAXIMO_OVERLAY_SALIDA_MS = 2500;

export const AuthGate = ({ children }) => {
  const { user, isCheckingAuth } = userAuth();
  const isSigningOut = useAuthStore((state) => state.isSigningOut);
  const finalizarCierreSesion = useAuthStore(
    (state) => state.finalizarCierreSesion,
  );

  useEffect(() => {
    if (!isSigningOut || user) return;
    const timer = setTimeout(
      finalizarCierreSesion,
      TIEMPO_MAXIMO_OVERLAY_SALIDA_MS,
    );
    return () => clearTimeout(timer);
  }, [isSigningOut, user, finalizarCierreSesion]);

  const mostrarPantallaCarga = isCheckingAuth || isSigningOut;

  return (
    <>
      {!isCheckingAuth && children}
      <AnimatePresence>
        {mostrarPantallaCarga && (
          <Overlay
            key="spinner1-auth-gate"
            initial={!isCheckingAuth ? { opacity: 0 } : false}
            animate={{
              opacity: 1,
              transition: { duration: 0.2, ease: "easeOut" },
            }}
            exit={{
              opacity: 0,
              transition: { duration: 0.25, ease: "easeOut" },
            }}
          >
            <Spinner1
              texto={
                isSigningOut ? "Cerrando sesión..." : "Verificando sesión..."
              }
            />
          </Overlay>
        )}
      </AnimatePresence>
    </>
  );
};

const Overlay = styled(motion.div)`
  position: fixed;
  inset: 0;
  z-index: 9999;
  background-color: ${({ theme }) => theme.bgtotal};
`;
