import React from 'react';
import { Container, Row, Col, Card, Button } from 'react-bootstrap';

const pricingPlans = [
  {
    title: 'Basic',
    price: '$9.99',
    period: 'month',
    features: [
      'Access to basic courses',
      'Limited resource library',
      'Email support',
      '1 project',
    ],
  },
  {
    title: 'Pro',
    price: '$19.99',
    period: 'month',
    features: [
      'Access to all courses',
      'Full resource library',
      'Priority email support',
      '5 projects',
      'Certificate of completion',
    ],
  },
  {
    title: 'Enterprise',
    price: '$49.99',
    period: 'month',
    features: [
      'Access to all courses',
      'Full resource library',
      '24/7 phone and email support',
      'Unlimited projects',
      'Custom learning paths',
      'Team management tools',
    ],
  },
];

const Pricing = () => {
  return (
    <section id="pricing" className="py-5">
      <Container>
        <h2 className="text-center mb-5">Pricing</h2>
        <Row>
          {pricingPlans.map((plan, index) => (
            <Col key={index} md={4} className="mb-4">
              <Card>
                <Card.Header style={{ backgroundColor: '#4ADE80', color: 'white' }}>
                  <h3 className="text-center mb-0">{plan.title}</h3>
                </Card.Header>
                <Card.Body>
                  <div className="text-center mb-4">
                    <h4>{plan.price}</h4>
                    <span className="text-muted">per {plan.period}</span>
                  </div>
                  <ul className="list-unstyled">
                    {plan.features.map((feature, idx) => (
                      <li key={idx} className="mb-2">
                        ✓ {feature}
                      </li>
                    ))}
                  </ul>
                  <Button variant="outline-primary" block className="mt-4">
                    Try Now
                  </Button>
                </Card.Body>
              </Card>
            </Col>
          ))}
        </Row>
      </Container>
    </section>
  );
};

export default Pricing;