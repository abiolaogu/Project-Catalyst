import React from 'react';
import { Container, Row, Col, Card, CardBody, Button } from 'reactstrap';
import appsImage from '../Images/appsimage.png';
import img from "../Images/customers.svg";

const AboutUs = () => {
  const primaryColor = '#4ADE80';

  return (
    <section className="py-5" style={{ backgroundColor: '#f8f9fa' }}>
      <Container>
        <Row className="align-items-center">
          {/* Left side */}
          <Col md={6} className="mb-4 mb-md-0">
            <h1 className="display-5 fw-bold text-dark mb-4">
              LOGO Bulk SMS Service Company
            </h1>
            <p className="lead text-muted mb-4">
              Lorem ipsum dolor sit amet, consectetur adipiscing elit. Nullam in dui mauris.
              Vivamus hendrerit arcu sed erat molestie vehicula. Sed auctor neque eu tellus
              rhoncus ut eleifend nibh porttitor.
            </p>
            <Button
              color="primary"
              size="lg"
              className="px-4 py-2"
              style={{ backgroundColor: primaryColor, border: 'none' }}
            >
              Read More
            </Button>
          </Col>

          {/* Right side */}
          <Col md={6}>
            <Row>
              {[1, 2, 3, 4].map((index) => (
                <Col sm={6} key={index} className="mb-4">
                  <Card className="h-100 shadow-sm">
                    <CardBody>
                      <div className="d-flex align-items-center mb-3">
                        <div
                          className="me-3 rounded-circle"
                          style={{
                            width: '40px',
                            height: '40px',
                            backgroundColor: primaryColor,
                            backgroundImage: `url(${appsImage})`,
                            backgroundSize: 'cover',
                            backgroundPosition: 'center'
                          }}
                        ></div>
                        <h5 className="card-title mb-0" style={{ color: primaryColor }}>Card {index}</h5>
                      </div>
                      <p className="card-text text-muted">
                        Lorem ipsum dolor sit amet, consectetur adipiscing elit. Nullam in dui mauris.
                      </p>
                    </CardBody>
                  </Card>
                </Col>
              ))}
            </Row>
          </Col>
        </Row>
      </Container>
    </section>
  );
};

export default AboutUs;