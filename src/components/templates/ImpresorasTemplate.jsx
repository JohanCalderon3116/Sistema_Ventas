import styled from "styled-components";
import { Btn1 } from "../moleculas/Btn1";
import { Icon } from "@iconify/react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useImpresorasStore } from "../../store/ImpresorasStore";
import { BarLoader } from "react-spinners";
import { SelectList } from "../ui/lists/SelectList";
import { toast, Toaster } from "sonner";
import { useAsignacionCajaSucursalesStore } from "../../store/AsignacionCajaSucursales";
import { useCierreCajaStore } from "../../store/CierreCajaStore";
import { useEmpresaStore } from "../../store/EmpresaStore";
import { useUsuariosStore } from "../../store/UsuariosStore";
import { HeaderImpresoras } from "../organismos/ImpresorasDesing/HeaderImpresoras";
import { ChristmasSnowMelt, SectionHolidayEmblem } from "../../christmas";
import { imprimirPdfDirectoQZ } from "../../utils/qzPrinter";
import ticketVenta from "../../reports/TicketVenta";

const QZ_DOWNLOAD_URL = "https://qz.io/download/";

export const ImpresorasTemplate = () => {
  const {
    verificarEstadoQZ,
    mostrarListaImpresoras,
    selectImpresora,
    setSelectImpresora,
    editarImpresoras,
    mostrarImpresorasXCaja,
  } = useImpresorasStore();

  const { datSucursalesAsignadas, sucursalesItemSelectAsignadas } =
    useAsignacionCajaSucursalesStore();
  const { dataCierreCaja } = useCierreCajaStore();
  const { dataempresa } = useEmpresaStore();
  const { datausuarios } = useUsuariosStore();
  const queryClient = useQueryClient();

  const asignacionActual =
    sucursalesItemSelectAsignadas ||
    (Array.isArray(datSucursalesAsignadas)
      ? datSucursalesAsignadas[0]
      : datSucursalesAsignadas) ||
    dataCierreCaja;
  const idCajaAsignada =
    asignacionActual?.id_caja ?? asignacionActual?.caja?.id ?? null;

  const {
    data: estadoQZ,
    isLoading: isLoadingQZ,
    isFetching: isFetchingQZ,
    refetch: refetchQZ,
  } = useQuery({
    queryKey: ["verificar conexion qz tray"],
    queryFn: verificarEstadoQZ,
    refetchOnWindowFocus: false,
    retry: false,
  });

  const qzConectado = Boolean(estadoQZ?.conectado);

  const { data: dataImpresorasXCaja } = useQuery({
    queryKey: [
      "mostrar impresoras x caja",
      {
        id_caja: idCajaAsignada,
      },
    ],
    queryFn: () =>
      mostrarImpresorasXCaja({
        id_caja: idCajaAsignada,
      }),
    enabled: !!idCajaAsignada,
    refetchOnWindowFocus: false,
  });

  const { data: dataImpresorasLocales = [] } = useQuery({
    queryKey: ["mostrar impresoras locales qz"],
    queryFn: mostrarListaImpresoras,
    enabled: qzConectado,
    refetchOnWindowFocus: false,
  });

  const { mutate: doEditar, isPending } = useMutation({
    mutationKey: ["editar impresora"],
    mutationFn: editar,
    onError: (error) => {
      toast.error(`Error en impresora: ${error.message}`);
    },
    onSuccess: () => {
      toast.success("Impresora guardada correctamente");
      queryClient.invalidateQueries({
        queryKey: ["mostrar impresoras x caja"],
      });
    },
  });

  async function editar() {
    const nombreElegido = selectImpresora?.name;
    const nombreLimpio =
      nombreElegido && nombreElegido !== "Seleccione una impresora"
        ? nombreElegido
        : "-";

    if (nombreLimpio === "-") {
      throw new Error("Selecciona una impresora antes de guardar");
    }

    const p = {
      id: dataImpresorasXCaja?.id ?? null,
      id_caja: idCajaAsignada,
      state: Boolean(dataImpresorasXCaja?.state),
      pc_name: "QZ Tray",
      ip_local: "localhost",
      name: nombreLimpio,
    };
    return await editarImpresoras(p);
  }

  const probarTicket = async () => {
    const printerName = selectImpresora?.name;
    if (
      !printerName ||
      printerName === "-" ||
      printerName === "Seleccione una impresora"
    ) {
      toast.warning("Selecciona una impresora antes de probar");
      return;
    }
    try {
      const ahora = new Date();
      const dataPrueba = {
        hora: ahora.toLocaleTimeString("en-US", {
          hour12: true,
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        }),
        fecha: ahora.toLocaleDateString(),
        id_fiscal: dataempresa?.id_fiscal,
        logo: dataempresa?.logo,
        nombre: dataempresa?.nombre || "SoftCreate POS",
        direccion_empresa: dataempresa?.direccion_fiscal,
        pais: dataempresa?.pais,
        id_venta: "PRUEBA-001",
        nombre_usuario: datausuarios?.nombres || "Cajero",
        id_empresa: dataempresa?.id,
        nombre_cliente: "Cliente Prueba",
        cc: "-",
        direccion_cliente: "-",
        productos: [
          {
            cantidad: 1,
            descripcion: "Ticket de prueba impresión directa",
            precio_venta: 1000,
            subtotal: 1000,
          },
        ],
        tipo_de_pago: "Efectivo",
        formas_pago: [{ metodo: "Efectivo", monto: 1000 }],
        vuelto: 0,
        monto_total: 1000,
        monto_anticipo_aplicado: 0,
        saldo_pagado_hoy: 1000,
        total_original: 1000,
        descuento_tipo: "ninguno",
        descuento_porcentaje: 0,
        descuento_valor: 0,
        pie_pagina: dataempresa?.pie_pagina_ticket || "Impresora configurada correctamente",
        nombre_comprobante: "TICKET DE PRUEBA",
        telefono: dataempresa?.telefono_celular,
      };
      const pdfRes = await ticketVenta("b64", dataPrueba);
      await imprimirPdfDirectoQZ(printerName, pdfRes?.content);
      toast.success("Ticket de prueba enviado directo a la impresora");
    } catch (error) {
      toast.error(
        `No se pudo imprimir el ticket de prueba: ${error?.message || "Verifica QZ Tray"}`,
      );
    }
  };

  const abrirDescargaQZ = () => {
    const link = document.createElement("a");
    link.href = QZ_DOWNLOAD_URL;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const reintentarConexion = async () => {
    const res = await refetchQZ();
    if (res?.data?.conectado) {
      toast.success("Conexión con QZ Tray establecida");
      queryClient.invalidateQueries({
        queryKey: ["mostrar impresoras locales qz"],
      });
    } else {
      toast.warning("QZ Tray aún no responde en este equipo");
    }
  };

  if (isLoadingQZ) {
    return (
      <LoaderWrap>
        <BarLoader color="#71717A" />
      </LoaderWrap>
    );
  }

  return (
    <Container>
      <Toaster richColors></Toaster>
      {qzConectado ? (
        <SubContainer>
          <SectionHolidayEmblem moduleKey="impresoras" size={70} />
          <HeaderImpresoras qzConectado={qzConectado}></HeaderImpresoras>
          <Title>Impresoras</Title>
          <CardBox>
            <SelectList
              data={dataImpresorasLocales}
              displayField="name"
              placeholder="Seleccione una impresora"
              onSelect={setSelectImpresora}
              itemSelect={selectImpresora}
            ></SelectList>
            <AccionesRow>
              <Btn1 titulo="Probar" funcion={probarTicket}></Btn1>
              <Btn1
                titulo="Guardar"
                bgcolor="#10B981"
                color="#FFFFFF"
                funcion={() => doEditar()}
                disabled={isPending}
              ></Btn1>
            </AccionesRow>
          </CardBox>
          <section className="advertencia">
            <Icon className="icono" icon="lucide:info" />
            <span>
              Aquí guardas y pruebas tu impresora térmica. Para imprimir directo
              sin ventana emergente, activa el switch Imprimir directo en la
              pantalla de cobro.
            </span>
          </section>
        </SubContainer>
      ) : (
        <SubContainer>
          <SectionHolidayEmblem moduleKey="impresoras" size={70} />
          <HeaderImpresoras qzConectado={false}></HeaderImpresoras>
          <Title>Impresoras</Title>
          <SubTitle>QZ Tray no está conectado en este equipo</SubTitle>
          <CardBox>
            <ChristmasSnowMelt variant="card" />
            <Btn1
              titulo="Descargar QZ Tray"
              bgcolor="#121216"
              color="#FFFFFF"
              funcion={abrirDescargaQZ}
            ></Btn1>
            <Btn1
              titulo={
                isFetchingQZ ? "Verificando..." : "Reintentar conexión"
              }
              funcion={reintentarConexion}
              disabled={isFetchingQZ}
            ></Btn1>
          </CardBox>
          <span className="descripcion">
            Instala y abre QZ Tray en tu computador para guardar tu impresora y
            habilitar la impresión directa desde el cobro.
          </span>
          <section className="advertencia">
            <Icon className="icono" icon="lucide:info" />
            <span>
              Verifica que el servicio de QZ Tray esté activo en segundo plano y
              pulsa Reintentar conexión.
            </span>
          </section>
        </SubContainer>
      )}
    </Container>
  );
};

const LoaderWrap = styled.div`
  min-height: 60vh;
  display: flex;
  align-items: center;
  justify-content: center;
`;

const Container = styled.div`
  max-width: 460px;
  min-height: 100vh;
  display: flex;
  align-items: center;
  margin: auto;
  padding: 24px 16px;
  position: relative;
`;

const SubContainer = styled.div`
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 14px;
  .descripcion {
    text-align: center;
    font-size: 13.5px;
    color: ${({ theme }) => theme.colorSubtitle};
  }
  .advertencia {
    background-color: ${({ theme }) => theme.bgcards};
    border: 1px solid ${({ theme }) => theme.color2};
    border-radius: 12px;
    padding: 14px 16px;
    display: flex;
    gap: 12px;
    color: ${({ theme }) => theme.colorSubtitle};
    width: 100%;
    align-items: center;
    font-size: 13px;
    .icono {
      font-size: 22px;
      flex-shrink: 0;
      color: ${({ theme }) => theme.text};
    }
  }
`;

const Title = styled.h1`
  font-size: 28px;
  margin: 0 0 8px;
  font-weight: 700;
  text-align: center;
`;

const SubTitle = styled.span`
  font-size: 15px;
  font-weight: 500;
  text-align: center;
  color: ${({ theme }) => theme.colorSubtitle};
`;

const CardBox = styled.div`
  display: flex;
  align-items: center;
  padding: 24px 20px;
  position: relative;
  border-radius: 16px;
  min-height: 180px;
  flex-direction: column;
  justify-content: center;
  gap: 14px;
  background-color: ${({ theme }) => theme.bgcards};
  border: 1px solid ${({ theme }) => theme.color2};
`;

const AccionesRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  flex-wrap: wrap;
  width: 100%;
`;
