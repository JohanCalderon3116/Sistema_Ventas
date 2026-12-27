import styled, { keyframes, useTheme } from "styled-components";
import {
  ContentAccionesTabla,
  Paginacion,
  supabase,
  useAsignacionCajaSucursalesStore,
  useUsuariosStore,
} from "../../../index";
import Swal from "sweetalert2";
import { v } from "../../../styles/variables";
import { useEffect, useState } from "react";
import {
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table";
import { FaArrowsAltV } from "react-icons/fa";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

const AVATAR_DEFAULT =
  "https://i.ibb.co/KjJmzQYz/persona-de-libre-dedicacion.png";

const pulseDot = keyframes`
  0%, 100% {
    transform: scale(1);
    box-shadow: 0 0 0 0 rgba(16, 185, 129, 0.6);
  }
  50% {
    transform: scale(1.08);
    box-shadow: 0 0 0 5px rgba(16, 185, 129, 0);
  }
`;

export function TablaUsuarios(props) {
  if (props.data == null) return null;
  return <TablaUsuariosContent {...props} />;
}

function TablaUsuariosContent({
  data,
  SetopenRegistro,
  setdataSelect,
  setAccion,
}) {
  const queryClinet = useQueryClient();
  const [pagina, setPagina] = useState(1);
  const [datas, setData] = useState(data);
  const [columnFilters, setColumnFilters] = useState([]);
  const [logosPorUsuario, setLogosPorUsuario] = useState({});
  const { eliminarUsuariosAsignados, datausuarios, usuariosEnLinea } =
    useUsuariosStore();
  const { setSelectItem } = useAsignacionCajaSucursalesStore();
  const theme = useTheme();

  useEffect(() => {
    const cargarLogos = async () => {
      if (!Array.isArray(data) || data.length === 0) return;
      const ids = data
        .map((item) => item?.id_usuario)
        .filter((id) => id !== undefined && id !== null);
      if (ids.length === 0) return;

      const { data: usuariosDb, error } = await supabase
        .from("usuarios")
        .select("id, logo")
        .in("id", ids);

      if (!error && Array.isArray(usuariosDb)) {
        const mapa = {};
        usuariosDb.forEach((u) => {
          mapa[Number(u.id)] =
            !u.logo || u.logo === "-" ? AVATAR_DEFAULT : u.logo;
        });
        setLogosPorUsuario(mapa);
      }
    };

    cargarLogos();
  }, [data]);

  function eliminar(p) {
    Swal.fire({
      title: "¿Estás seguro(a)?",
      text: "Una vez eliminado, ¡no podrá recuperar este registro!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: theme.halloweenPrimary,
      cancelButtonColor: theme.halloweenDanger,
      confirmButtonText: "Si, eliminar",
      background: theme.bg2,
      color: theme.text,
    }).then(async (result) => {
      if (result.isConfirmed) {
        await eliminarUsuariosAsignados({ id: p.id_usuario });
        toast.success("El usuario se eliminó correctamente 🫠");
        queryClinet.invalidateQueries({
          queryKey: ["mostrar usuarios asignados"],
        });
      } else {
        toast.info("No eliminaste el usuario, quedó como estaba 🙂‍↔️");
      }
    });
  }

  function editar(data) {
    SetopenRegistro(true);
    setdataSelect(data);
    setAccion("Editar");
    setSelectItem(data);
  }

  const columns = [
    {
      accessorKey: "usuario",
      header: "Usuario",
      cell: (info) => {
        const fila = info.row.original;
        const idUsuario = Number(fila?.id_usuario);
        const esUsuarioActual =
          Boolean(datausuarios?.id) && Number(datausuarios.id) === idUsuario;
        const estaEnLinea =
          esUsuarioActual || Boolean(usuariosEnLinea?.[idUsuario]);

        const logoDesdeFila =
          fila?.logo && fila.logo !== "-" ? fila.logo : null;
        const logoActual =
          esUsuarioActual && datausuarios?.logo && datausuarios.logo !== "-"
            ? datausuarios.logo
            : null;
        const avatarUrl =
          logoActual ||
          logoDesdeFila ||
          logosPorUsuario[idUsuario] ||
          AVATAR_DEFAULT;

        return (
          <UserCell>
            <AvatarWrapper $online={estaEnLinea}>
              <Avatar
                src={avatarUrl}
                alt={info.getValue() || "Usuario"}
                onError={(e) => {
                  e.currentTarget.src = AVATAR_DEFAULT;
                }}
              />
              {estaEnLinea && <StatusDot title="Sesión activa (En línea)" />}
            </AvatarWrapper>
            <UserMeta>
              <div className="name-row">
                <span className="user-name">{info.getValue()}</span>
                {esUsuarioActual && <span className="you-pill">Tú</span>}
              </div>
              <span className={`session-label ${estaEnLinea ? "online" : ""}`}>
                {estaEnLinea ? "En línea" : "Sin sesión activa"}
              </span>
            </UserMeta>
          </UserCell>
        );
      },
      enableColumnFilter: true,
      filterFn: (row, columnId, filterStatuses) => {
        if (filterStatuses.length === 0) return true;
        const status = row.getValue(columnId);
        return filterStatuses.includes(status?.id);
      },
    },
    {
      accessorKey: "email",
      header: "Correo",
      cell: (info) => <span>{info.getValue()}</span>,
      enableColumnFilter: true,
      filterFn: (row, columnId, filterStatuses) => {
        if (filterStatuses.length === 0) return true;
        const status = row.getValue(columnId);
        return filterStatuses.includes(status?.id);
      },
    },
    {
      accessorKey: "sucursal",
      header: "Sucursal",
      cell: (info) => <span>{info.getValue()}</span>,
      enableColumnFilter: true,
      filterFn: (row, columnId, filterStatuses) => {
        if (filterStatuses.length === 0) return true;
        const status = row.getValue(columnId);
        return filterStatuses.includes(status?.id);
      },
    },
    {
      accessorKey: "caja",
      header: "Caja",
      cell: (info) => <span>{info.getValue()}</span>,
      enableColumnFilter: true,
      filterFn: (row, columnId, filterStatuses) => {
        if (filterStatuses.length === 0) return true;
        const status = row.getValue(columnId);
        return filterStatuses.includes(status?.id);
      },
    },
    {
      accessorKey: "rol",
      header: "Rol",
      cell: (info) => <span>{info.getValue()}</span>,
      enableColumnFilter: true,
      filterFn: (row, columnId, filterStatuses) => {
        if (filterStatuses.length === 0) return true;
        const status = row.getValue(columnId);
        return filterStatuses.includes(status?.id);
      },
    },
    {
      accessorKey: "estadouser",
      header: "Estado",
      cell: (info) => <span>{info.getValue()}</span>,
      enableColumnFilter: true,
      filterFn: (row, columnId, filterStatuses) => {
        if (filterStatuses.length === 0) return true;
        const status = row.getValue(columnId);
        return filterStatuses.includes(status?.id);
      },
    },
    {
      accessorKey: "acciones",
      header: "",
      enableSorting: false,
      cell: (info) => (
        <div data-title="Acciones" className="ContentCell">
          <ContentAccionesTabla
            funcionEditar={() => editar(info.row.original)}
            funcionEliminar={() => eliminar(info.row.original)}
          />
        </div>
      ),
      enableColumnFilter: true,
      filterFn: (row, columnId, filterStatuses) => {
        if (filterStatuses.length === 0) return true;
        const status = row.getValue(columnId);
        return filterStatuses.includes(status?.id);
      },
    },
  ];

  const table = useReactTable({
    data,
    columns,
    state: {
      columnFilters,
    },
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    columnResizeMode: "onChange",
    meta: {
      updateData: (rowIndex, columnId, value) =>
        setData((prev) =>
          prev.map((row, index) =>
            index === rowIndex
              ? {
                  ...prev[rowIndex],
                  [columnId]: value,
                }
              : row,
          ),
        ),
    },
  });

  return (
    <>
      <Container>
        <table className="responsive-table">
          <thead>
            {table.getHeaderGroups().map((headerGroup) => (
              <tr key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <th key={header.id}>
                    {header.column.columnDef.header}
                    {header.column.getCanSort() && (
                      <span
                        style={{ cursor: "pointer" }}
                        onClick={header.column.getToggleSortingHandler()}
                      >
                        <FaArrowsAltV />
                      </span>
                    )}
                    {
                      {
                        asc: " 🔼",
                        desc: " 🔽",
                      }[header.column.getIsSorted()]
                    }
                    <div
                      onMouseDown={header.getResizeHandler()}
                      onTouchStart={header.getResizeHandler()}
                      className={`resizer ${
                        header.column.getIsResizing() ? "isResizing" : ""
                      }`}
                    />
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody>
            {table.getRowModel().rows.map((item) => (
              <tr key={item.id}>
                {item.getVisibleCells().map((cell) => (
                  <td key={cell.id}>
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        <Paginacion
          table={table}
          irinicio={() => table.setPageIndex(0)}
          pagina={table.getState().pagination.pageIndex + 1}
          setPagina={setPagina}
          maximo={table.getPageCount()}
        />
      </Container>
    </>
  );
}

const UserCell = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  text-align: left;
  width: 280px;
  max-width: 100%;
  margin: 0 auto;
`;

const AvatarWrapper = styled.div`
  position: relative;
  width: 42px;
  height: 42px;
  border-radius: 50%;
  padding: 2px;
  flex-shrink: 0;
  background: ${({ theme }) => theme.bg2};
  border: 1.5px solid
    ${({ theme, $online }) =>
      $online ? "rgba(16, 185, 129, 0.55)" : theme.color2};
  display: flex;
  align-items: center;
  justify-content: center;
  transition: border-color 0.25s ease;
`;

const Avatar = styled.img`
  width: 100%;
  height: 100%;
  border-radius: 50%;
  object-fit: cover;
  display: block;
`;

const StatusDot = styled.span`
  position: absolute;
  bottom: 0;
  right: 0;
  width: 11px;
  height: 11px;
  border-radius: 50%;
  background-color: #10b981;
  border: 2px solid ${({ theme }) => theme.bgtotal || "#09090b"};
  animation: ${pulseDot} 2.4s infinite ease-in-out;
`;

const UserMeta = styled.div`
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 2px;
  min-width: 0;

  .name-row {
    display: flex;
    align-items: center;
    gap: 6px;
  }

  .user-name {
    font-weight: 700;
    font-size: 14px;
    color: ${({ theme }) => theme.text};
    line-height: 1.2;
  }

  .you-pill {
    font-size: 10px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    padding: 1px 6px;
    border-radius: 999px;
    background: rgba(16, 185, 129, 0.14);
    color: #10b981;
    border: 1px solid rgba(16, 185, 129, 0.3);
    line-height: 1.3;
  }

  .session-label {
    font-size: 11.5px;
    font-weight: 500;
    color: ${({ theme }) => theme.colorSubtitle};
    line-height: 1.2;

    &.online {
      color: #10b981;
      font-weight: 600;
    }
  }
`;

const Container = styled.div`
  position: relative;
  margin: 3% 2%;
  color: ${({ theme }) => theme.text};

  @media (min-width: ${v.bpbart}) {
    margin: 2%;
  }
  @media (min-width: ${v.bphomer}) {
    margin: 2em auto;
  }

  .responsive-table {
    width: 100%;
    margin-bottom: 1.5em;
    border-spacing: 0;
    @media (min-width: ${v.bpbart}) {
      font-size: 0.9em;
    }
    @media (min-width: ${v.bpmarge}) {
      font-size: 1em;
    }
    thead {
      position: absolute;
      padding: 0;
      border: 0;
      height: 1px;
      width: 1px;
      overflow: hidden;

      @media (min-width: ${v.bpbart}) {
        position: relative;
        height: auto;
        width: auto;
        overflow: auto;
      }
      th {
        border-bottom: 2px solid ${({ theme }) => theme.halloweenBorder};
        font-weight: 700;
        text-align: center;
        color: ${({ theme }) => theme.halloweenPrimary};
        &:first-of-type {
          text-align: center;
        }
      }
    }
    tbody,
    tr,
    th,
    td {
      display: block;
      padding: 0;
      text-align: left;
      white-space: normal;
    }
    tr {
      @media (min-width: ${v.bpbart}) {
        display: table-row;
      }
    }

    th,
    td {
      padding: 0.5em;
      vertical-align: middle;
      @media (min-width: ${v.bplisa}) {
        padding: 0.75em 0.5em;
      }
      @media (min-width: ${v.bpbart}) {
        display: table-cell;
        text-align: center;
        vertical-align: middle;
        padding: 0.5em;
      }
      @media (min-width: ${v.bpmarge}) {
        padding: 0.75em 0.5em;
      }
      @media (min-width: ${v.bphomer}) {
        padding: 0.75em;
      }
    }
    tbody {
      @media (min-width: ${v.bpbart}) {
        display: table-row-group;
      }
      tr {
        margin-bottom: 1em;
        @media (min-width: ${v.bpbart}) {
          display: table-row;
          border-width: 1px;
          transition: background-color 0.2s ease;
          &:hover {
            background: ${({ theme }) => theme.bgAlpha};
          }
        }
        &:last-of-type {
          margin-bottom: 0;
        }
      }
      th[scope="row"] {
        @media (min-width: ${v.bplisa}) {
          border-bottom: 1px solid rgba(161, 161, 161, 0.32);
        }
        @media (min-width: ${v.bpbart}) {
          background-color: transparent;
          text-align: center;
          color: ${({ theme }) => theme.text};
        }
      }
      .ContentCell {
        text-align: right;
        display: flex;
        justify-content: space-between;
        align-items: center;
        height: 50px;
        border-bottom: 1px solid rgba(161, 161, 161, 0.32);
        @media (min-width: ${v.bpbart}) {
          justify-content: center;
          text-align: center;
          border-bottom: none;
        }
      }
      td {
        text-align: right;
        @media (min-width: ${v.bpbart}) {
          text-align: center;
        }
      }
      td[data-title]:before,
      .ContentCell[data-title]:before {
        content: attr(data-title);
        float: left;
        font-size: 0.8em;
        @media (min-width: ${v.bplisa}) {
          font-size: 0.9em;
        }
        @media (min-width: ${v.bpbart}) {
          content: none;
        }
      }
    }
  }
`;
