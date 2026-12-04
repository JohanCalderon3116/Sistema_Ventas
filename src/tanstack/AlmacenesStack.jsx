import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAlmacenesStore } from "../store/AlmacenesStore";
import { useCierreCajaStore } from "../store/CierreCajaStore";
import { useSucursalesStore } from "../store/SucursalesStore";
import { ConvertirCapitalize } from "../utils/Conversiones";
import { toast } from "sonner";
import { useEmpresaStore } from "../store/EmpresaStore";
import Swal from "sweetalert2";
import { useTheme } from "styled-components";

export const useMostrarAlmacenesXSucursalQueryStack = () => {
  const { mostrarAlmacenesXSucursal } = useAlmacenesStore();
  const { dataCierreCaja } = useCierreCajaStore();
  return useQuery({
    queryKey: [
      "mostrar almacenes por sucursal",
      dataCierreCaja?.caja?.id_sucursal,
    ],
    queryFn: () =>
      mostrarAlmacenesXSucursal({
        id_sucursal: dataCierreCaja?.caja?.id_sucursal,
      }),
    enabled: !!dataCierreCaja?.caja?.id_sucursal,
    refetchOnWindowFocus: false,
    retry: 1,
  });
};
export const useMostrarAlmacenesXSucursalItemSelectQueryStack = () => {
  const { mostrarAlmacenesXSucursal } = useAlmacenesStore();
  const { sucursalesItemSelect, dataSucursales } = useSucursalesStore();
  return useQuery({
    queryKey: [
      "mostrar almacenes por sucursal item select",
      sucursalesItemSelect?.id,
    ],
    queryFn: () =>
      mostrarAlmacenesXSucursal({
        id_sucursal: sucursalesItemSelect?.id,
      }),
    enabled: !!dataSucursales && !!sucursalesItemSelect?.id,
    refetchOnWindowFocus: false,
    retry: 1,
  });
};
export const useInsertarAlmacenesXSucursalMuattionStack = () => {
  const queryClient = useQueryClient();
  const {
    accion: accionAlmacen,
    almacenSelelctItem,
    editarAlmacenes,
    insertarAlmacenes,
    setStateAlmacen,
  } = useAlmacenesStore();
  const insertar = async (data) => {
    if (accionAlmacen == "Editar") {
      const p = {
        id: almacenSelelctItem?.id,
        nombre: ConvertirCapitalize(data.nombre),
      };
      await editarAlmacenes(p);
    } else {
      const p = {
        id_sucursal: almacenSelelctItem?.id,
        nombre: ConvertirCapitalize(data.nombre),
      };
      await insertarAlmacenes(p);
    }
  };
  return useMutation({
    mutationKey: ["insertar almacen"],
    mutationFn: insertar,
    onError: (error) => {
      toast.error(
        `No pudimos guardar tu almacén, ${error.message} algo falló en el proceso 😬`,
      );
    },
    onSuccess: () => {
      toast.success("Tu almacén quedó registrado correctamente 🥹");
      queryClient.invalidateQueries({
        queryKey: ["mostrar almacenes x empresa"],
      });
      queryClient.invalidateQueries({
        queryKey: ["mostrar almacenes por sucursal"],
      });
      queryClient.invalidateQueries({
        queryKey: ["mostrar almacenes por sucursal item select"],
      });
      queryClient.invalidateQueries({ queryKey: ["mostrar stock"] });
      queryClient.invalidateQueries({
        queryKey: ["mostrar Stock Almacenes y Producto"],
      });
      queryClient.invalidateQueries({
        queryKey: ["mostrar stock almacen y producto"],
      });
      setStateAlmacen(false);
    },
  });
};
export const useMostrarAlmacenesXEmpresaQueryStack = () => {
  const { dataempresa } = useEmpresaStore();
  const { mostrarAlmacenesXEmpresa } = useAlmacenesStore();
  return useQuery({
    queryKey: ["mostrar almacenes x empresa", { id_empresa: dataempresa?.id }],
    queryFn: () => mostrarAlmacenesXEmpresa({ id_empresa: dataempresa?.id }),
    enabled: !!dataempresa?.id,
    retry: 1,
  });
};
export const useEliminarAlmacenesMutationStack = () => {
  const theme = useTheme();
  const queryClient = useQueryClient();
  const { eliminarAlmacen } = useAlmacenesStore();
  const controladorEliminarAlmacen = (id) => {
    return new Promise((resolve, reject) => {
      Swal.fire({
        title: "¿Estás seguro(a)(o)?",
        text: "Una vez eliminado, se eliminaran todas las ventas relacionadas",
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: theme.halloweenPrimary,
        cancelButtonColor: theme.halloweenDanger,
        confirmButtonText: "Sí, eliminar",
        background: theme.bg2,
        color: theme.text,
      }).then(async (result) => {
        if (result.isConfirmed) {
          try {
            await eliminarAlmacen({ id: id });
            resolve();
          } catch (error) {
            reject(error);
          }
        } else {
          reject(new Error("Eliminación cancelada"));
        }
      });
    });
  };
  return useMutation({
    mutationKey: ["eliminar almacenes"],
    mutationFn: controladorEliminarAlmacen,
    onError: (error) => {
      if (error.message === "Eliminación cancelada") {
        toast.info(error.message);
        return;
      }
      toast.error(
        `No pudimos eliminar tu almacén, algo falló en el proceso: ${error.message} 🤨`,
      );
    },
    onSuccess: () => {
      toast.success("Tu almacén se eliminó correctamente 🙃");
      queryClient.invalidateQueries({
        queryKey: ["mostrar almacenes x empresa"],
      });
      queryClient.invalidateQueries({
        queryKey: ["mostrar almacenes por sucursal"],
      });
      queryClient.invalidateQueries({
        queryKey: ["mostrar almacenes por sucursal item select"],
      });
      queryClient.invalidateQueries({ queryKey: ["mostrar stock"] });
      queryClient.invalidateQueries({
        queryKey: ["mostrar Stock Almacenes y Producto"],
      });
      queryClient.invalidateQueries({
        queryKey: ["mostrar stock almacen y producto"],
      });
      queryClient.invalidateQueries({ queryKey: ["mostrar total inventario"] });
    },
  });
};
