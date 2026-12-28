import styled from "styled-components";
import { Icon } from "@iconify/react";
import { toast, Toaster } from "sonner";
import { Btn1 } from "../moleculas/Btn1";
import { useCerrarSesion } from "../../hooks/useCerrarSesion";
import {
  construirLinkWhatsappVeronica,
  formatearMontoCop,
  formatearTelefonoDisplay,
} from "../../utils/suscripcionUiHelper";

export const PantallaBloqueoSuscripcion = ({
  estadoSuscripcion,
  onVerificarEstado,
  verificando = false,
}) => {
  const cerrarSesion = useCerrarSesion();

  const nombreEmpresa =
    estadoSuscripcion?.nombre_empresa || "Empresa registrada";
  const numeroFactura = estadoSuscripcion?.numero_factura || "-";
  const periodo =
    estadoSuscripcion?.mes_facturado ||
    estadoSuscripcion?.periodo_clave ||
    "Período vigente";
  const saldoPendiente = formatearMontoCop(
    estadoSuscripcion?.saldo_pendiente_cop ?? estadoSuscripcion?.total_cop ?? 0,
  );
  const nequiDestino = formatearTelefonoDisplay(
    estadoSuscripcion?.nequi_destino || "3116025328",
  );
  const whatsappVeronica = formatearTelefonoDisplay(
    estadoSuscripcion?.whatsapp_veronica || "3163511784",
  );
  const enRevision = estadoSuscripcion?.estado_factura === "en_revision";

  const abrirWhatsapp = () => {
    const url = construirLinkWhatsappVeronica(estadoSuscripcion);
    window.open(url, "_blank", "noopener,noreferrer");
  };

  const verificarAhora = async () => {
    if (!onVerificarEstado) return;
    const resultado = await onVerificarEstado();
    const nuevoEstado = resultado?.data?.estado_acceso;
    if (nuevoEstado && nuevoEstado !== "bloqueado") {
      toast.success("Servicio reactivado correctamente");
    } else {
      toast.info(
        "El pago aún figura pendiente. Envía tu comprobante a Verónica para activar al instante.",
      );
    }
  };

  return (
    <Overlay role="alertdialog" aria-modal="true">
      <Toaster richColors position="top-center" />
      <Card>
        <IconoWrap>
          <Icon icon="lucide:shield-alert" width="38" height="38" />
        </IconoWrap>
        <Titulo>Servicio suspendido temporalmente</Titulo>
        <Subtitulo>
          La fecha límite de pago (día 1 del mes) venció. No se pueden realizar
          ventas ni operaciones hasta confirmar el pago con Verónica o acordar
          una prórroga con Johan Calderón.
        </Subtitulo>

        {enRevision && (
          <BannerRevision>
            <Icon icon="lucide:clock-4" width="20" height="20" />
            <span>
              Tu comprobante ya fue recibido y se encuentra en verificación
              manual por Johan Calderón. Esta pantalla se desbloqueará
              automáticamente al confirmarse.
            </span>
          </BannerRevision>
        )}

        <ResumenBox>
          <FilaDato>
            <span className="etiqueta">Empresa</span>
            <strong className="valor">{nombreEmpresa}</strong>
          </FilaDato>
          <FilaDato>
            <span className="etiqueta">Factura</span>
            <strong className="valor">{numeroFactura}</strong>
          </FilaDato>
          <FilaDato>
            <span className="etiqueta">Período</span>
            <strong className="valor">{periodo}</strong>
          </FilaDato>
          <FilaDato>
            <span className="etiqueta">Saldo pendiente</span>
            <strong className="valor destacado">{saldoPendiente}</strong>
          </FilaDato>
          <FilaDato>
            <span className="etiqueta">Nequi / Corresponsal</span>
            <strong className="valor">{nequiDestino}</strong>
          </FilaDato>
          <FilaDato>
            <span className="etiqueta">WhatsApp Verónica</span>
            <strong className="valor">{whatsappVeronica}</strong>
          </FilaDato>
        </ResumenBox>

        <Acciones>
          <Btn1
            titulo="Enviar soporte a Verónica (WhatsApp)"
            bgcolor="#10B981"
            color="#FFFFFF"
            width="100%"
            funcion={abrirWhatsapp}
          />
          <Btn1
            titulo={
              verificando
                ? "Verificando estado..."
                : "Ya pagué — Verificar estado"
            }
            bgcolor="#121216"
            color="#FFFFFF"
            width="100%"
            disabled={verificando}
            funcion={verificarAhora}
          />
          <Btn1
            titulo="Cerrar sesión"
            bgcolor="#EF4444"
            color="#FFFFFF"
            width="100%"
            funcion={cerrarSesion}
          />
        </Acciones>

        <NotaPie>
          Al validarse tu pago o asignarse una prórroga, el acceso a SoftCreate
          POS se restablecerá automáticamente sin cerrar sesión.
        </NotaPie>
      </Card>
    </Overlay>
  );
};

const Overlay = styled.div`
  position: fixed;
  inset: 0;
  z-index: 99999;
  background-color: ${({ theme }) => theme.bgtotal};
  color: ${({ theme }) => theme.text};
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  overflow-y: auto;
`;

const Card = styled.section`
  width: min(520px, 100%);
  background-color: ${({ theme }) => theme.bgcards};
  border: 1px solid ${({ theme }) => theme.color2};
  border-radius: 20px;
  padding: 28px 24px;
  box-shadow: 0 24px 60px rgba(0, 0, 0, 0.35);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  text-align: center;
`;

const IconoWrap = styled.div`
  width: 68px;
  height: 68px;
  border-radius: 50%;
  background-color: rgba(239, 68, 68, 0.14);
  color: #ef4444;
  display: flex;
  align-items: center;
  justify-content: center;
`;

const Titulo = styled.h1`
  margin: 0;
  font-size: 22px;
  font-weight: 800;
  color: ${({ theme }) => theme.text};
`;

const Subtitulo = styled.p`
  margin: 0;
  font-size: 14px;
  line-height: 1.55;
  color: ${({ theme }) => theme.colorSubtitle};
`;

const BannerRevision = styled.div`
  width: 100%;
  box-sizing: border-box;
  padding: 12px 14px;
  border-radius: 12px;
  background-color: rgba(245, 158, 11, 0.12);
  border: 1px solid rgba(245, 158, 11, 0.4);
  color: #f59e0b;
  display: flex;
  align-items: flex-start;
  gap: 10px;
  text-align: left;
  font-size: 13px;
  line-height: 1.45;
  font-weight: 600;
`;

const ResumenBox = styled.div`
  width: 100%;
  box-sizing: border-box;
  padding: 14px 16px;
  border-radius: 14px;
  background-color: ${({ theme }) => theme.bgtotal};
  border: 1px solid ${({ theme }) => theme.color2};
  display: flex;
  flex-direction: column;
  gap: 9px;
`;

const FilaDato = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  font-size: 13.5px;

  .etiqueta {
    color: ${({ theme }) => theme.colorSubtitle};
  }

  .valor {
    color: ${({ theme }) => theme.text};
    text-align: right;
  }

  .destacado {
    color: #ef4444;
    font-size: 15.5px;
  }
`;

const Acciones = styled.div`
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 10px;
`;

const NotaPie = styled.span`
  font-size: 12px;
  line-height: 1.45;
  color: ${({ theme }) => theme.colorSubtitle};
`;
