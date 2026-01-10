import React from 'react';
import { Container, Row, Col, Carousel } from 'react-bootstrap';
import img from '../Images/testimonyimg.svg';

const testimonials = [
  {
    name: "John Doe",
    role: "Software Developer",
    content: "CurateLearn has revolutionized the way I approach self-learning. The curated content is top-notch!",
  },
  {
    name: "Jane Smith",
    role: "Data Scientist",
    content: "I've tried many learning platforms, but CurateLearn stands out with its personalized approach and quality resources.",
  },
  {
    name: "Mike Johnson",
    role: "UX Designer",
    content: "Thanks to CurateLearn, I've been able to upskill rapidly and stay ahead in my field. Highly recommended!",
  },
];

const Testimonials = () => {
  return (
    <section id="testimonials" style={{ backgroundColor: '#4ADE80', padding: '60px 0' }}>
      <Container>
        <Row className="justify-content-center">
          <Col md={8} className="text-center">
            <h2 className="mb-4 text-white">What Our Users Say</h2>
            <Carousel>
              {testimonials.map((testimonial, index) => (
                <Carousel.Item key={index}>
                  <div className="bg-white p-4 rounded d-flex align-items-center">
                    <img 
                      src={img} 
                      alt={`${testimonial.name}'s testimonial`} 
                      style={{ width: '80px', height: '80px', borderRadius: '50%', marginRight: '20px' }}
                    />
                    <div className="text-left">
                      <p className="mb-3">{testimonial.content}</p>
                      <h5 className="mb-0">{testimonial.name}</h5>
                      <p className="mb-0 text-muted">{testimonial.role}</p>
                    </div>
                  </div>
                </Carousel.Item>
              ))}
            </Carousel>
          </Col>
        </Row>
      </Container>
    </section>
  );
};

export default Testimonials;