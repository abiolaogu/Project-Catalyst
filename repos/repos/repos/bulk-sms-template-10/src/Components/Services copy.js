import React from 'react';
import { Container, Row, Col, Button } from 'reactstrap';
import img from "../Images/customers.svg";

const AboutUs = () => {
  const primaryColor = '#4ADE80';

  return (
    <section className="py-0" style={{ backgroundColor: '#f8f9fa' }}>
          <Col md={12}>
            <div className="d-flex justify-content-center align-items-center h-100">
              <img 
                src={img} 
                alt="Customers" 
                className="img-fluid" 
                style={{ maxHeight: '400px', width: 'auto' }}
              />
            </div>
          </Col>
    </section>
  );
};

export default AboutUs;