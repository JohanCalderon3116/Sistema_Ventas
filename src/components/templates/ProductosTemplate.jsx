import styled from "styled-components";
import {
  Btn1,
  Buscador,
  RegistrarProductos,
  TablaProductos,
  Title,
  useEmpresaStore,
  useProductosStore,
} from "../../index";
import { useMemo, useState } from "react";
import Confetti from "react-confetti-boom";
import { Toaster } from "sonner";
import { Icon } from "@iconify/react";
import { PageHeaderHolidayBadge } from "../../christmas";
import { filtrarProductosConfig } from "../../utils/productosSearch";

export const ProductosTemplate = () => {
  const { dataempresa } = useEmpresaStore();
  const {
    dataProductos,
    setBuscador,
    generarCodigo,
    buscador,
    resultadosBusqueda,
  } = useProductosStore();
  const [openRegistro, setOpenRegistro] = useState(false);
  const [accion, setAccion] = useState("");
  const [dataSelect, setdataSelect] = useState([]);
  const [isExploding, setIsExploding] = useState(false);

  const dataAMostrar = useMemo(() => {
    const texto = String(buscador || "").trim();
    if (!texto) return dataProductos || [];

    const combinados = [];
    const vistos = new Set();
    for (const item of [
      ...(dataProductos || []),
      ...(resultadosBusqueda || []),
    ]) {
      if (!item?.id || vistos.has(item.id)) continue;
      vistos.add(item.id);
      combinados.push(item);
    }

    return filtrarProductosConfig(
      combinados,
      texto,
      dataempresa?.cantidad_codigo,
    );
  }, [
    buscador,
    dataProductos,
    resultadosBusqueda,
    dataempresa?.cantidad_codigo,
  ]);

  function nuevoRegistro() {
    setOpenRegistro(!openRegistro);
    setAccion("Nuevo");
    setdataSelect([]);
    setIsExploding(false);
    generarCodigo();
  }

  return (
    <Container>
      <Toaster richColors position="top-center"></Toaster>
      <RegistrarProductos
        setIsExploding={setIsExploding}
        onClose={() => setOpenRegistro(!openRegistro)}
        dataSelect={dataSelect}
        accion={accion}
        state={openRegistro}
      ></RegistrarProductos>
      <section className="area1">
        <PageHeaderHolidayBadge
          moduleKey="productos"
          label="Catálogo Navidad 2026"
        />
        <Title>Productos</Title>
        <Btn1
          funcion={nuevoRegistro}
          bgcolor="#18181B"
          color="255,255,255"
          titulo="Nuevo"
          border="1px"
          icono={<Icon icon="lucide:plus" />}
        />
      </section>
      <section className="area2">
        <Buscador
          value={buscador}
          setBuscador={setBuscador}
          placeholder="Buscar por nombre, código de barras o código interno..."
        ></Buscador>
      </section>
      <section className="main">
        {isExploding && <Confetti></Confetti>}
        <TablaProductos
          data={dataAMostrar}
          SetopenRegistro={setOpenRegistro}
          setAccion={setAccion}
          setdataSelect={setdataSelect}
        ></TablaProductos>
      </section>
    </Container>
  );
};

const Container = styled.div`
  height: calc(100vh - 30px);
  padding: 15px;
  display: grid;
  grid-template:
    "area1" 60px
    "area2" 60px
    "main" auto;
  .area1 {
    grid-area: area1;
    position: relative;
    display: flex;
    justify-content: end;
    align-items: center;
    gap: 15px;
  }
  .area2 {
    grid-area: area2;
    display: flex;
    justify-content: end;
    align-items: center;
  }
  .main {
    grid-area: main;
  }
`;
