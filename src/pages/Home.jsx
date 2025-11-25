// frontend/src/pages/Home.jsx
import { Container, Row, Col, Carousel } from "react-bootstrap";
import cafe1 from "../imagenes/imagen1.png";
import cafe2 from "../imagenes/imagen2.jpg";
import cafe3 from "../imagenes/imagen3.jpg";

export default function Home() {
  return (
    <section className="hero-section">
      <Container>
        {/* Texto de bienvenida */}
        <Row className="justify-content-start mb-3">
          <Col lg={10} xl={8} className="hero-text">
            <h1>Bienvenido a Cafe Leblanc</h1>
            <p>
              Disfruta de los mejores sabores inspirados en la cafetería más
              emblemática de Tokyo. Explora nuestros productos, administra el
              catálogo y mantente al día con la experiencia Leblanc.
            </p>
          </Col>
        </Row>

        {/* Carrusel debajo del texto */}
        <div className="hero-carousel-wrapper">
          <Carousel fade interval={5000} pause="hover">
            <Carousel.Item>
              <img
                className="d-block w-100"
                src={cafe1}
                alt="Café LeBlanc 1"
              />
              <Carousel.Caption>
                <h5>Un rincón acogedor</h5>
              </Carousel.Caption>
            </Carousel.Item>

            <Carousel.Item>
              <img
                className="d-block w-100"
                src={cafe2}
                alt="Café LeBlanc 2"
              />
              <Carousel.Caption>
                <h5>Sabores únicos</h5>
              </Carousel.Caption>
            </Carousel.Item>

            <Carousel.Item>
              <img
                className="d-block w-100"
                src={cafe3}
                alt="Café LeBlanc 3"
              />
              <Carousel.Caption>
                <h5>Tu lugar en Tokyo</h5>
              </Carousel.Caption>
            </Carousel.Item>
          </Carousel>
        </div>
      </Container>
    </section>
  );
}
