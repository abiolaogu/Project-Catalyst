import React from "react";
import {
  Col,
  Container,
  Row,
  Accordion,
  AccordionItem,
  AccordionHeader,
  AccordionBody,
} from "reactstrap";

const Services = () => {
  const [open, setOpen] = React.useState("0");

  const toggle = (id) => {
    if (open === id) {
      setOpen();
    } else {
      setOpen(id);
    }
  };

  return (
    <React.Fragment>
      <section id="faq" style={{ background: "#FFFFFF" }}>
        <Container>
          <Row>
            <Col className="col-12">
              <div className="justify-content-between d-flex align-items-center mt-3 mb-4"></div>

              <Row className="justify-content-center mt-3">
                <Col lg={8}>
                  <div className="text-center pt-5 text-light mb-5">
                    <h1 className="fw-bold text-dark">Frequently Asked Questions</h1>
                    <p className="mb-4 text-dark ff-secondary">
                      Our mission is to create a supportive environment where
                      individuals with a shared enthusiasm can come..
                    </p>
                  </div>
                </Col>
              </Row>

              <Row className="justify-content-center mb-3">
                <Col lg={8}>
                  <Accordion open={open} toggle={toggle}>
                    <AccordionItem>
                      <AccordionHeader targetId="1">
                      Is my financial data secure?
                      </AccordionHeader>
                      <AccordionBody accordionId="1">
                      Yes, we use industry-standard encryption and security protocols to protect your data.
                      </AccordionBody>
                    </AccordionItem>
                    <AccordionItem>
                      <AccordionHeader targetId="2">
                      What other payment method is needed?
                      </AccordionHeader>
                      <AccordionBody accordionId="2">
                        You can contact us through our website's contact form or
                        email us at contact@weblowagency.com.
                      </AccordionBody>
                    </AccordionItem>
                    <AccordionItem>
                      <AccordionHeader targetId="3">
                        What are your working hours?
                      </AccordionHeader>
                      <AccordionBody accordionId="3">
                        Our working hours are Monday to Friday, 9 AM to 6 PM.
                      </AccordionBody>
                    </AccordionItem>
                    <AccordionItem>
                      <AccordionHeader targetId="3">
                        What are your working hours?
                      </AccordionHeader>
                      <AccordionBody accordionId="3">
                        Our working hours are Monday to Friday, 9 AM to 6 PM.
                      </AccordionBody>
                    </AccordionItem>
                  </Accordion>
                </Col>
              </Row>
            </Col>
          </Row>
        </Container>
      </section>
    </React.Fragment>
  );
};

export default Services;
