import React from "react";
import Container from "react-bootstrap/Container";
import Row from "react-bootstrap/Row";
import Col from "react-bootstrap/Col";

const Footer = () => {
  const footerStyle = {
    background: "linear-gradient(90deg, #FFFFFF 0%, #4ADE80 100%)",
    color: "#121212",
    paddingTop: "10px",
    paddingBottom: "20px",
  };

  const textCenter = {
    textAlign: "start",
  };

  const linkStyle = {
    color: "#121212",
    textDecoration: "none",
    margin: "30px 40px", // Adjusted margin for links
  };

  return (
    <footer style={footerStyle}>
      <Container>
        <Row className="py-5"> {/* Added padding on the y-axis */}
          <Col lg={4}>
            <div>
                <h2>BULK SMS App</h2>
              <p className="ff-secondary">
                You can build any type of web application like eCommerce, CRM,
                CMS, Project management apps, Admin Panels, etc using Velzon.
              </p>
              <p style={textCenter}>© 2024 Your Company. All rights reserved.</p>
            </div>
          </Col>
          <Col lg={8}>
            <Row>
              <Col sm={6}>
                <h5>Quick Links</h5>
                <ul className="list-unstyled">
                  <li>
                    <a href="#home" style={linkStyle}>Home</a>
                  </li>
                  <li>
                    <a href="#services" style={linkStyle}>Services</a>
                  </li>
                  <li>
                    <a href="#portfolio" style={linkStyle}>Portfolio</a>
                  </li>
                  <li>
                    <a href="#contact" style={linkStyle}>Contact</a>
                  </li>
                  <li>
                    <a href="#faq" style={linkStyle}>FAQ's</a>
                  </li>
                </ul>
              </Col>
              <Col sm={6}>
                <h5>Company</h5>
                <ul className="list-unstyled">
                  <li>
                    <a href="#about" style={linkStyle}>About Us</a>
                  </li>
                  <li>
                    <a href="#team" style={linkStyle}>Our Team</a>
                  </li>
                  <li>
                    <a href="#blog" style={linkStyle}>Blog</a>
                  </li>
                  <li>
                    <a href="#testimonials" style={linkStyle}>Testimonials</a>
                  </li>
                  <li>
                    <a href="#pricing" style={linkStyle}>Pricing</a>
                  </li>
                </ul>
              </Col>
            </Row>
          </Col>
        </Row>
      </Container>
    </footer>
  );
};

export default Footer;
