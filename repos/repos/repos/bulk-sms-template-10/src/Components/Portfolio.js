import React from "react";
import {
  Container,
  Card,
  Col,
  Row,
} from "react-bootstrap";

import img1 from "../Images/standardimg.png";

const Services = () => {
  const serviceCards = Array(6).fill({
    title: "Service",
    description: "Lorem Ipsum is simply dummy text of the any an printing and typesetting industry. Lorem Ipsum has been the industry's."
  });

  return (
    <React.Fragment>
      <section id="services" className="mt-4" style={{ background: "#FFFFFF" }}>
        <Container>
          <h2 className="text-center mb-5">Services</h2>
          <Row>
            {[0, 1, 2].map((colIndex) => (
              <Col md={4} key={colIndex}>
                {[0, 1].map((cardIndex) => {
                  const serviceIndex = colIndex * 2 + cardIndex;
                  const service = serviceCards[serviceIndex];
                  return (
                    <Card className="mb-4" key={serviceIndex} style={{ maxWidth: '18rem' }}>
                      <Card.Body className="text-center">
                        <div className="mb-3">
                          <img
                            src={img1}
                            alt={`Service ${serviceIndex + 1}`}
                            style={{
                              width: '80px',
                              height: '80px',
                              borderRadius: '50%',
                              objectFit: 'cover',
                            }}
                          />
                        </div>
                        <h6 className="card-title mb-2">{`${service.title} ${serviceIndex + 1}`}</h6>
                        <p className="card-text small">{service.description}</p>
                      </Card.Body>
                    </Card>
                  );
                })}
              </Col>
            ))}
          </Row>
        </Container>
      </section>
    </React.Fragment>
  );
};

export default Services;