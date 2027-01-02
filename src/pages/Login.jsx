import { useEffect } from "react";
import { LoginTemplate } from "../index";
import { useAuthStore } from "../store/AuthStore";

export const Login = () => {
  const finalizarCierreSesion = useAuthStore(
    (state) => state.finalizarCierreSesion,
  );

  useEffect(() => {
    finalizarCierreSesion();
  }, [finalizarCierreSesion]);
  return <LoginTemplate></LoginTemplate>;
};
