import styled from "styled-components";
import { GiPadlock } from "react-icons/gi";
import { CHRISTMAS_VERSION_LABEL } from "../../christmas/config/christmasCalendar";
import { useChristmas } from "../../christmas/context/ChristmasContext";

export function Footer({ isLogin = false }) {
  const { isChristmasActive } = useChristmas();
  const showChristmasVersion = isLogin && isChristmasActive;

  return (
    <Container>
      <section className="lock">
        <GiPadlock aria-hidden="true" />
        <span>
          Esta es una página segura de SoftCreate. Si tienes dudas sobre la
          autenticidad del sistema, comunícate con nuestro equipo de soporte a
          través de nuestros medios digitales.
        </span>
      </section>
      <section className="derechos">
        {showChristmasVersion ? (
          <span className="christmas-version" data-christmas-version="true">
            {CHRISTMAS_VERSION_LABEL}
          </span>
        ) : (
          <span>SoftCreate POS v: 2..0.0.2.9</span>
        )}
        <div className="separador"></div>
        <span>Ing: Johan Camilo Calderón Álvarez</span>
        <div className="separador"></div>
        <span>© 2026 Todos los derechos reservados</span>
      </section>
    </Container>
  );
}

const isDarkTheme = (theme) =>
  theme?.text === "#FFFFFF" ||
  theme?.bgtotal === "#050505" ||
  theme?.bgtotal === "#000000" ||
  theme?.bgtotal === "#121216" ||
  theme?.bgtotal === "#09090B" ||
  theme?.bgtotal === "#101010";

const Container = styled.div`
  display: flex;
  flex-direction: column;
  font-size: 12.2px;
  color: ${({ theme }) => (isDarkTheme(theme) ? "#B4B4BE" : "#3F3F46")};
  gap: 5px;
  margin: 10px;
  .lock {
    border-bottom: 1px solid
      ${({ theme }) =>
        isDarkTheme(theme)
          ? "rgba(255, 255, 255, 0.14)"
          : "rgba(17, 17, 17, 0.16)"};
    gap: 5px;
    display: flex;
    align-items: center;
    padding-bottom: 4px;
  }
  .derechos {
    display: flex;
    justify-content: space-between;
    align-items: center;
    .separador {
      width: 1px;
      background-color: ${({ theme }) =>
        isDarkTheme(theme)
          ? "rgba(255, 255, 255, 0.2)"
          : "rgba(17, 17, 17, 0.2)"};
      margin-top: 4px;
      height: 80%;
      align-items: center;
      display: flex;
    }
    span {
      margin-top: 5px;
    }
  }
`;
