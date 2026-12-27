import { useState } from "react";
import styled from "styled-components";
import {
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table";
import { FaArrowsAltV } from "react-icons/fa";
import { Icon } from "@iconify/react";
import { Paginacion } from "./Paginacion";
import { v } from "../../../styles/variables";
import { FormatearNumeroDinero } from "../../../utils/Conversiones";

const ETIQUETAS_TIPO = {
  anticipo: "Anticipo recibido",
  aplicacion_venta: "Aplicado a venta",
  devolucion: "Devolución",
};

export function TablaMovimientosAnticipos(props) {
  if (props.data == null) return null;
  return <TablaMovimientosAnticiposContent {...props} />;
}

function TablaMovimientosAnticiposContent({
  data,
  dataempresa,
  onVerVenta,
  onVerMovimiento,
}) {
  const [pagina, setPagina] = useState(1);
  const [columnFilters, setColumnFilters] = useState([]);
  const currency = dataempresa?.currency || "COP";
  const iso = dataempresa?.iso || "CO";

  const columns = [
    {
      accessorKey: "fecha_movimiento",
      header: "Fecha y hora",
      cell: (info) => (
        <div data-title="Fecha y hora" className="ContentCell">
          {info.getValue()}
        </div>
      ),
    },
    {
      accessorKey: "cliente_nombre",
      header: "Cliente",
      cell: (info) => (
        <div data-title="Cliente" className="ContentCell">
          <strong>{info.getValue()}</strong>
        </div>
      ),
    },
    {
      accessorKey: "tipo_movimiento",
      header: "Tipo",
      cell: (info) => {
        const tipo = String(info.getValue() || "").toLowerCase();
        return (
          <div data-title="Tipo" className="ContentCell">
            <span className={`badge ${tipo}`}>
              {ETIQUETAS_TIPO[tipo] || info.getValue()}
            </span>
          </div>
        );
      },
    },
    {
      accessorKey: "monto",
      header: "Monto",
      cell: (info) => (
        <div data-title="Monto" className="ContentCell">
          <strong>
            {FormatearNumeroDinero(Number(info.getValue()) || 0, currency, iso)}
          </strong>
        </div>
      ),
    },
    {
      accessorKey: "saldo_anterior",
      header: "Saldo anterior",
      cell: (info) => (
        <div data-title="Saldo anterior" className="ContentCell">
          {FormatearNumeroDinero(Number(info.getValue()) || 0, currency, iso)}
        </div>
      ),
    },
    {
      accessorKey: "saldo_nuevo",
      header: "Saldo nuevo",
      cell: (info) => (
        <div data-title="Saldo nuevo" className="ContentCell">
          {FormatearNumeroDinero(Number(info.getValue()) || 0, currency, iso)}
        </div>
      ),
    },
    {
      accessorKey: "metodo_pago",
      header: "Método de pago",
      cell: (info) => (
        <div data-title="Método de pago" className="ContentCell">
          {info.getValue() || "-"}
        </div>
      ),
    },
    {
      accessorKey: "usuario_nombre",
      header: "Usuario / Cajero",
      cell: (info) => (
        <div data-title="Usuario / Cajero" className="ContentCell">
          {info.getValue() || "-"}
        </div>
      ),
    },
    {
      accessorKey: "observacion",
      header: "Observación",
      cell: (info) => {
        const row = info.row.original;
        const obs = info.getValue();
        return (
          <div data-title="Observación" className="ContentCell">
            {obs ||
              (row.nro_comprobante
                ? `Comprobante ${row.nro_comprobante}`
                : "-")}
          </div>
        );
      },
    },
    {
      accessorKey: "acciones",
      header: "Venta / Ticket",
      enableSorting: false,
      cell: (info) => {
        const row = info.row.original;
        const tieneVenta = Boolean(row.id_venta);
        return (
          <div data-title="Venta / Ticket" className="ContentCell">
            <BtnVerVenta
              type="button"
              onClick={() =>
                tieneVenta ? onVerVenta?.(row.id_venta) : onVerMovimiento?.(row)
              }
              title={
                tieneVenta
                  ? "Ver ticket de venta"
                  : "Ver comprobante de anticipo"
              }
            >
              <Icon icon="mdi:receipt-text-outline" width="18" height="18" />
              <span>Ver ticket</span>
            </BtnVerVenta>
          </div>
        );
      },
    },
  ];

  const table = useReactTable({
    data,
    columns,
    state: { columnFilters },
    onColumnFiltersChange: setColumnFilters,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    columnResizeMode: "onChange",
  });

  return (
    <Container>
      {data.length === 0 ? (
        <EmptyBox>
          No se encontraron movimientos de anticipos con los filtros
          seleccionados.
        </EmptyBox>
      ) : (
        <>
          <TableWrapper>
            <table className="responsive-table">
              <thead>
                {table.getHeaderGroups().map((headerGroup) => (
                  <tr key={headerGroup.id}>
                    {headerGroup.headers.map((header) => (
                      <th key={header.id}>
                        {header.column.columnDef.header}
                        {header.column.getCanSort() && (
                          <span
                            style={{ cursor: "pointer", marginLeft: 4 }}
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
                        {flexRender(
                          cell.column.columnDef.cell,
                          cell.getContext(),
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </TableWrapper>
          <Paginacion
            table={table}
            irinicio={() => table.setPageIndex(0)}
            pagina={table.getState().pagination.pageIndex + 1}
            setPagina={setPagina}
            maximo={table.getPageCount()}
          />
        </>
      )}
    </Container>
  );
}

const Container = styled.div`
  position: relative;
  min-width: 0;
  width: 100%;
  max-width: 100%;
  box-sizing: border-box;
  margin: 0;
  color: ${({ theme }) => theme.text};
  .badge {
    padding: 4px 10px;
    border-radius: 999px;
    font-size: 0.82em;
    font-weight: 700;
    white-space: nowrap;
    &.anticipo {
      background-color: rgba(16, 185, 129, 0.16);
      color: #10b981;
    }
    &.aplicacion_venta {
      background-color: rgba(124, 58, 237, 0.16);
      color: #7c3aed;
    }
    &.devolucion {
      background-color: rgba(239, 68, 68, 0.16);
      color: #ef4444;
    }
  }
  .responsive-table {
    width: 100%;
    margin-bottom: 1.5em;
    border-spacing: 0;
    @media (min-width: ${v.bpbart}) {
      font-size: 0.86em;
    }
    @media (min-width: ${v.bpmarge}) {
      font-size: 0.9em;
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
        overflow: visible;
      }
      th {
        border-bottom: 2px solid ${({ theme }) => theme.color2};
        font-weight: 700;
        text-align: center;
        color: ${({ theme }) => theme.text};
        white-space: normal;
        line-height: 1.25;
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
        padding: 0.6em 0.4em;
      }
      @media (min-width: ${v.bpbart}) {
        display: table-cell;
        text-align: center;
        vertical-align: middle;
        padding: 0.55em 0.35em;
      }
      @media (min-width: ${v.bphomer}) {
        padding: 0.65em 0.45em;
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
          &:hover {
            background: ${({ theme }) => theme.bgAlpha};
          }
        }
        &:last-of-type {
          margin-bottom: 0;
        }
      }
      .ContentCell {
        text-align: right;
        display: flex;
        justify-content: space-between;
        align-items: center;
        min-height: 44px;
        border-bottom: 1px solid rgba(161, 161, 161, 0.25);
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
      .ContentCell[data-title]:before {
        content: attr(data-title);
        font-size: 0.85em;
        opacity: 0.7;
        @media (min-width: ${v.bpbart}) {
          content: none;
        }
      }
    }
  }
`;

const TableWrapper = styled.div`
  width: 100%;
  max-width: 100%;
  overflow-x: auto;
`;

const BtnVerVenta = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 5px 10px;
  border-radius: 8px;
  border: 1px solid rgba(16, 185, 129, 0.35);
  background-color: rgba(16, 185, 129, 0.12);
  color: #10b981;
  font-weight: 600;
  font-size: 12.5px;
  white-space: nowrap;
  cursor: pointer;
  transition: all 0.2s ease;
  &:hover {
    background-color: rgba(16, 185, 129, 0.22);
  }
`;

const EmptyBox = styled.div`
  padding: 36px 20px;
  text-align: center;
  border-radius: 12px;
  border: 1px dashed ${({ theme }) => theme.color2};
  color: ${({ theme }) => theme.colorSubtitle};
`;
