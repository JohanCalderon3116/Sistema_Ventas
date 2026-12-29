import { useEffect } from "react";
import { LoginTemplate } from "../components/templates/LoginTemplate";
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
