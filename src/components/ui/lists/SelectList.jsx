import { Icon } from "@iconify/react/dist/iconify.js";
import { useState } from "react";
import styled from "styled-components";

export const SelectList = ({
  data,
  placeholder = "Seleccione una opción",
  onSelect,
  displayField = "nombre",
  itemSelect,
}) => {
  const [isOpen, setIsOpen] = useState(false);

  const toggleDropdown = () => setIsOpen((prev) => !prev);

  const handleSelect = (item) => {
    setIsOpen(false);
    onSelect(item);
  };

  return (
    <DropdownContainer>
      <DropdownHeader onClick={toggleDropdown}>
        <HeaderText>{itemSelect?.[displayField] || placeholder}</HeaderText>
        <Arrow $isOpen={isOpen}>
          <Icon icon="iconamoon:arrow-down-2-bold" width="24" height="24" />
        </Arrow>
      </DropdownHeader>

      {isOpen && (
        <DropdownList>
          {data?.length ? (
            data.map((item, index) => {
              // Compara por id; si no hay id, por referencia
              const isSelected =
                item?.id !== undefined
                  ? item.id === itemSelect?.id
                  : item === itemSelect;

              return (
                <DropdownItem
                  key={item?.id ?? index}
                  onClick={() => handleSelect(item)}
                  $isSelected={isSelected}
                >
                  {isSelected && <CheckMark>✔</CheckMark>}
                  {item?.[displayField]}
                </DropdownItem>
              );
            })
          ) : (
            <EmptyMessage>Sin resultados</EmptyMessage>
          )}
        </DropdownList>
      )}
    </DropdownContainer>
  );
};

const DropdownContainer = styled.div`
  position: relative;
  width: ${({ $width }) => $width};
  min-width: 220px;
`;

const DropdownHeader = styled.div`
  background-color: ${({ theme }) => theme.body};
  color: ${({ theme }) => theme.text};
  padding: 8px 15px;
  border: 1px solid #333;
  border-radius: 5px;
  cursor: pointer;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
`;

const HeaderText = styled.span`
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 270px;
`;

const Arrow = styled.span`
  display: flex;
  transform: ${({ $isOpen }) => ($isOpen ? "rotate(180deg)" : "rotate(0deg)")};
  transition: transform 0.3s ease;
`;

const DropdownList = styled.div`
  position: absolute;
  top: 100%;
  left: 0;
  margin-top: 5px;
  min-width: 100%;
  width: max-content;
  max-width: 320px;
  max-height: 150px;
  overflow-y: auto;
  overflow-x: hidden;
  background-color: ${({ theme }) => theme.body};
  border: 1px solid #333;
  border-radius: 5px;
  z-index: 1000;
`;

const DropdownItem = styled.div`
  padding: 10px 15px;
  color: ${({ theme }) => theme.text};
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  overflow-wrap: anywhere;
  background-color: ${({ $isSelected, theme }) =>
    $isSelected ? theme.bg : "transparent"};
  transition: background-color 0.2s ease;

  &:hover {
    background-color: ${({ theme }) => theme.bg2};
  }
`;

const EmptyMessage = styled.div`
  padding: 10px 15px;
  color: ${({ theme }) => theme.text};
`;

const CheckMark = styled.span`
  color: ${({ theme }) => theme.text};
  font-size: 14px;
`;