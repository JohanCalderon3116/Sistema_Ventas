import styled from "styled-components";

export const Toogle = ({ state, setstate }) => {
  return (
    <Container>
      <button
        type="button"
        className={state ? "toggle active" : "toggle"}
        onClick={setstate}
        aria-label={
          state ? "Cerrar menú de navegación" : "Abrir menú de navegación"
        }
        aria-expanded={Boolean(state)}
      >
        <span className="bars" id="bar1" aria-hidden="true"></span>
        <span className="bars" id="bar2" aria-hidden="true"></span>
        <span className="bars" id="bar3" aria-hidden="true"></span>
      </button>
    </Container>
  );
};

const Container = styled.div`
  position: fixed;
  display: flex;
  z-index: 101;
  .toggle {
    position: relative;
    width: 40px;
    height: 40px;
    padding: 0;
    border: none;
    background: transparent;
    cursor: pointer;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 10px;
    transition-duration: 0.3s;
    transform: scale(0.55);
    &.active {
      .bars {
        margin-left: 13px;
      }
      #bar2 {
        transform: rotate(135deg);
        margin-left: 0;
        transform-origin: center;
        transition-duration: 0.3s;
      }
      #bar1 {
        transform: rotate(45deg);
        transition-duration: 0.3s;
        transform-origin: left center;
      }
      #bar3 {
        transform: rotate(-45deg);
        transition-duration: 0.3s;
        transform-origin: left center;
      }
    }
  }

  .bars {
    display: block;
    width: 100%;
    height: 4px;
    background-color: ${({ theme }) => theme.text};
    border-radius: 5px;
    transition-duration: 0.3s;
  }
`;
