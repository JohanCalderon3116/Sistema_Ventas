import styled from "styled-components";
import { useEffect, useRef, useState } from "react";
import { Icon } from "@iconify/react/dist/iconify.js";

export function BuscadorList({
  setBuscador,
  data,
  onSelect,
  displayField = "nombre",
  itemSelect,
  placeholder = "Buscar...",
  openOnFocus = false,
  syncSelectedToInput = false,
  emptyMessage = "",
}) {
  const containerRef = useRef(null);
  const [isOpen, setIsOpen] = useState(false);
  const [inputValue, setInputValue] = useState(
    syncSelectedToInput && itemSelect?.[displayField]
      ? String(itemSelect[displayField])
      : "",
  );
  const [selected, setSelected] = useState(
    itemSelect?.[displayField] || "Selecciona una opcion",
  );

  useEffect(() => {
    if (!syncSelectedToInput) return;
    if (itemSelect?.[displayField]) {
      setInputValue(String(itemSelect[displayField]));
      setSelected(itemSelect);
    } else if (!itemSelect) {
      setInputValue("");
      setSelected(null);
    }
  }, [itemSelect, displayField, syncSelectedToInput]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target)
      ) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  function buscar(e) {
    const value = e.target.value;
    setInputValue(value);
    if (syncSelectedToInput && itemSelect) {
      onSelect(null);
    }
    setBuscador(value);
    setIsOpen(openOnFocus ? true : !!value);
  }

  const handleSelect = (item) => {
    setSelected(item);
    if (syncSelectedToInput) {
      setInputValue(String(item?.[displayField] || ""));
      setBuscador("");
    }
    setIsOpen(false);
    onSelect(item);
  };

  return (
    <Container ref={containerRef}>
      <section className="content">
        <Icon icon="ic:outline-search" width="22" height="22" />
        <input
          placeholder={placeholder}
          value={inputValue}
          onChange={buscar}
          onFocus={() =>
            setIsOpen(openOnFocus ? true : !!inputValue && data?.length > 0)
          }
          onClick={() => {
            if (openOnFocus) setIsOpen(true);
          }}
        />
        {isOpen && (
          <DropdownList>
            {data && data.length > 0
              ? data.map((item, index) => {
                  const isSelected =
                    itemSelect?.[displayField] === item?.[displayField] ||
                    item?.[displayField] === selected?.[displayField];
                  return (
                    <DropdownItem
                      key={item?.id ?? item?.id_cliente ?? index}
                      onMouseDown={(e) => {
                        e.preventDefault();
                        handleSelect(item);
                      }}
                      $isSelected={isSelected}
                    >
                      {isSelected && <CheckMark>✔</CheckMark>}
                      <span>{item?.[displayField]}</span>
                    </DropdownItem>
                  );
                })
              : emptyMessage && <EmptyItem>{emptyMessage}</EmptyItem>}
          </DropdownList>
        )}
      </section>
    </Container>
  );
}

const Container = styled.div`
  border-radius: 10px;
  height: 54px;
  width: 100%;
  align-items: center;
  display: flex;
  position: relative;
  color: ${(props) => props.theme.text};
  background-color: ${({ theme }) => theme.body};
  border: 2px solid ${({ theme }) => theme.color2};
  .content {
    padding: 0 14px;
    gap: 10px;
    display: flex;
    align-items: center;
    position: relative;
    width: 100%;
    height: 100%;
    .icono {
      font-size: 18px;
    }
    input {
      font-size: 15px;
      width: 100%;
      font-family: inherit;
      outline: none;
      background: none;
      border: 0;
      color: ${(props) => props.theme.text};
    }
  }
`;

const DropdownList = styled.div`
  position: absolute;
  top: 100%;
  left: 0;
  background-color: ${({ theme }) => theme.body};
  border: 1px solid ${({ theme }) => theme.color2};
  border-radius: 8px;
  margin-top: 6px;
  max-height: 220px;
  overflow-y: auto;
  z-index: 1000;
  min-width: 100%;
  width: 100%;
  max-width: 100%;
  box-shadow: 0 10px 24px rgba(0, 0, 0, 0.22);
`;

const DropdownItem = styled.div`
  padding: 10px 14px;
  color: ${({ theme }) => theme.text};
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  font-size: 14px;
  background-color: ${({ $isSelected, theme }) =>
    $isSelected ? theme.bg2 : "transparent"};
  transition: background-color 0.2s ease;

  &:hover {
    background-color: ${({ theme }) => theme.bg2};
  }
`;

const EmptyItem = styled.div`
  padding: 12px 14px;
  color: ${({ theme }) => theme.colorSubtitle};
  font-size: 13.5px;
  text-align: center;
`;

const CheckMark = styled.span`
  color: ${({ theme }) => theme.text};
  font-size: 14px;
`;
