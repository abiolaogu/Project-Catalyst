import React from "react";
import Container from "react-bootstrap/Container";
import Nav from "react-bootstrap/Nav";
import Navbar from "react-bootstrap/Navbar";
import { Button } from "reactstrap";

const NavBar = () => {
  const gradientBackgroundStyle = {
    background: "linear-gradient(70deg,  #FCFCFC 10%, #FCFCFC 50%)",
    // Add any other styles you want
  };

  const navLinkStyle = {
    marginLeft: '15px',
    marginRight: '15px',
    color: '#000',
    // Adjust the margins as needed for your desired spacing
  };

  const buttonStyle = {
    marginLeft: 'auto',
    backgroundColor: '#4ADE80', // Button background color set to #FF7223
    borderColor: '#4ADE80', // Button border color set to #FF7223
    // Add any other styles you want for the button
  };

  return (
    <>
      <Navbar bg="myRed" data-bs-theme="dark" style={gradientBackgroundStyle} expand="lg">
        <Container>
          <Navbar.Brand className="fw-bold " href="#home" style={{ color: '#121212' }}>
          LOGO
          </Navbar.Brand>
          <Navbar.Toggle aria-controls="basic-navbar-nav" />
          <Navbar.Collapse id="basic-navbar-nav">
            <Nav className="me-auto">
              <Nav.Link href="#home" style={navLinkStyle}>Home</Nav.Link>
              <Nav.Link href="#services" style={navLinkStyle}>About Us</Nav.Link>
              <Nav.Link href="#portfolio" style={navLinkStyle}>Services</Nav.Link>
              <Nav.Link href="#contact" style={navLinkStyle}>Pricing </Nav.Link>
              <Nav.Link href="#faq" style={navLinkStyle}>Testimonial</Nav.Link>
            </Nav>
            <Button color="primary" style={buttonStyle}>Login</Button>
          </Navbar.Collapse>
        </Container>
      </Navbar>
    </>
  );
};

export default NavBar;
