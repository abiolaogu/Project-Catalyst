import React from "react";
import Slider from "react-slick";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";

// Reusable Testimonial Component
const Testimonial = ({ image, name, feedback }) => {
  return (
    <div className="px-4">
      <div className="flex flex-col items-center justify-center">
        <img
          src={image}
          alt={`${name} profile`}
          className="w-24 h-24 rounded-full mb-4"
        />
        <h2 className="text-2xl font-semibold mb-2 text-center">{name}</h2>
        <p className="text-gray-700 text-center">{feedback}</p>
      </div>
    </div>
  );
};

const SliderTwo = () => {
  const settings = {
    dots: true,
    infinite: true,
    speed: 500,
    slidesToShow: 1,
    slidesToScroll: 1,
    autoplay: true,
    autoplaySpeed: 30000,
  };

  const testimonials = [
    {
      image: "images/ellie.png",
      name: "Ellie",
      feedback:
        "  The real-time analytics and seamless API integration have made our campaigns more efficient and effective.",
    },
    {
      image: "images/ellie.png",
      name: "John Doe",
      feedback:
        "Their API integration made automation seamless for our business. Now, we send instant notifications and updates effortlessly!",
    },
    {
      image: "images/ellie.png",
      name: "Jane Smith",
      feedback:
      " I highly recommend this  to any business looking to elevate their communication strategy!",
    },
  ];

  return (
    <>
      {/* Section Header */}
      <div className="flex flex-col items-center pt-28 px-4">
        <h1 className="text-4xl font-extrabold text-center">
          What Our Clients Have to Say
        </h1>
        <div className="w-24 h-24 mt-6 rounded-full overflow-hidden">
          <img src="images/fran.png" alt="Client" className="object-cover" />
        </div>
      </div>

      {/* Slider Section */}
      <div className="flex justify-center py-16 bg-gray-50">
        <div className="max-w-2xl w-full p-6 bg-white shadow-lg rounded-lg">
          <Slider {...settings}>
            {testimonials.map((testimonial, index) => (
              <Testimonial
                key={index}
                image={testimonial.image}
                name={testimonial.name}
                feedback={testimonial.feedback}
              />
            ))}
          </Slider>
        </div>
      </div>
    </>
  );
};

export default SliderTwo;
