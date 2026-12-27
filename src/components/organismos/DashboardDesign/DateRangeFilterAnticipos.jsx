import styled from "styled-components";
import { DatePicker } from "antd";
import { useEffect, useState } from "react";
import dayjs from "dayjs";
import { useAnticiposStore } from "../../../store/AnticiposStore";

const { RangePicker } = DatePicker;

export const DateRangeFilterAnticipos = () => {
  const [dates, setDates] = useState([]);
  const [singleDate, setSingleDate] = useState(null);
  const [activeRange, setActiveRange] = useState("Todo");
  const { setRangoFechas, limpiarFechas } = useAnticiposStore();

  const setSiempreRange = () => {
    setDates([]);
    setSingleDate(null);
    limpiarFechas();
    setActiveRange("Todo");
  };

  const handleDateChange = (val) => {
    setDates(val || []);
    if (val && val[0] && val[1]) {
      setRangoFechas(val[0].format("YYYY-MM-DD"), val[1].format("YYYY-MM-DD"));
    }
  };

  const handleSingleDateChange = (date) => {
    setSingleDate(date);
    setDates([]);
    if (date) {
      setRangoFechas(date.format("YYYY-MM-DD"), date.format("YYYY-MM-DD"));
    }
    setActiveRange("Por día");
  };

  const selectToday = () => {
    const today = dayjs().startOf("day");
    setSingleDate(today);
    setDates([]);
    setRangoFechas(today.format("YYYY-MM-DD"), today.format("YYYY-MM-DD"));
    setActiveRange("Hoy");
  };

  const setPresetRange = (days, rangeName) => {
    const startDate = dayjs().subtract(days, "day").startOf("day");
    const endDate = dayjs().endOf("day");
    setDates([startDate, endDate]);
    setRangoFechas(
      startDate.format("YYYY-MM-DD"),
      endDate.format("YYYY-MM-DD"),
    );
    setActiveRange(rangeName);
  };

  useEffect(() => {
    limpiarFechas();
  }, [limpiarFechas]);

  return (
    <Container>
      <ButtonGroup>
        <TimeRangeButton
          type="button"
          onClick={setSiempreRange}
          $isActive={activeRange === "Todo"}
        >
          Todo
        </TimeRangeButton>
        <TimeRangeButton
          type="button"
          onClick={() => setPresetRange(7, "7 días")}
          $isActive={activeRange === "7 días"}
        >
          Últimos 7 días
        </TimeRangeButton>
        <TimeRangeButton
          type="button"
          onClick={() => setPresetRange(30, "30 días")}
          $isActive={activeRange === "30 días"}
        >
          Últimos 30 días
        </TimeRangeButton>
        <TimeRangeButton
          type="button"
          onClick={() => setPresetRange(365, "12 meses")}
          $isActive={activeRange === "12 meses"}
        >
          Últimos 12 meses
        </TimeRangeButton>
        <TimeRangeButton
          type="button"
          onClick={selectToday}
          $isActive={activeRange === "Hoy"}
        >
          Hoy
        </TimeRangeButton>
        <TimeRangeButton
          type="button"
          onClick={() => setActiveRange("Por día")}
          $isActive={activeRange === "Por día"}
        >
          Por día
        </TimeRangeButton>
        <TimeRangeButton
          type="button"
          onClick={setSiempreRange}
          $isActive={activeRange === "Limpiar"}
        >
          Limpiar
        </TimeRangeButton>
      </ButtonGroup>
      {(activeRange === "30 días" ||
        activeRange === "12 meses" ||
        activeRange === "7 días") && (
        <StyleRangePicker onChange={handleDateChange} value={dates} />
      )}
      {activeRange === "Por día" && (
        <StyleDatePicker onChange={handleSingleDateChange} value={singleDate} />
      )}
    </Container>
  );
};

const Container = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin: 16px;
`;

const ButtonGroup = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
`;

const TimeRangeButton = styled.button`
  color: ${({ theme }) => theme.text};
  background-color: ${({ $isActive, theme }) =>
    $isActive ? theme.bg2 : "transparent"};
  border: 1px solid
    ${({ $isActive, theme }) => ($isActive ? theme.color2 : "transparent")};
  border-radius: 8px;
  padding: 8px 14px;
  font-size: 13.5px;
  font-weight: ${({ $isActive }) => ($isActive ? 600 : 400)};
  cursor: pointer;
`;

const StyleRangePicker = styled(RangePicker)`
  background-color: ${({ theme }) => theme.bg2};
  border: 2px dashed ${({ theme }) => theme.body};
  .ant-picker-input > input {
    color: ${({ theme }) => theme.text};
    font-weight: bold;
  }
  .ant-picker-suffix {
    color: ${({ theme }) => theme.text};
  }
`;

const StyleDatePicker = styled(DatePicker)`
  background-color: ${({ theme }) => theme.bg2};
  border: 2px dashed ${({ theme }) => theme.body};
  .ant-picker-input > input {
    color: ${({ theme }) => theme.text};
    font-weight: bold;
  }
  .ant-picker-suffix {
    color: ${({ theme }) => theme.text};
  }
`;
