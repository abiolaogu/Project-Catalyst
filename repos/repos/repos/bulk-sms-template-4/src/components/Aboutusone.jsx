import React, { useState } from "react";

const Aboutusone = () => {
  const [visibleSections, setVisibleSections] = useState({
    delivery: false,
    pricing: false,
    interface: false,
  });

  const toggleText = (section) => {
    setVisibleSections((prev) => ({
      ...prev,
      [section]: !prev[section],
    }));
  };

  // Data for service cards
  const serviceCards = [
    {
      id: "delivery",
      title: "Reliable & Fast Delivery",
      shortText: "Our platform delivers your messages swiftly and reliably.",
      expandedText: "We ensure that your messages reach their destination quickly and securely, with a focus on reliability.",
      icon: "images/wex.png",
      alt: "Fast Delivery Icon"
    },
    {
      id: "pricing",
      title: "Competitive Pricing",
      shortText: "Enjoy the best rates in the market, helping you maximize your profits.",
      expandedText: "Our pricing model is designed to be flexible and cost-effective, catering to businesses of all sizes.",
      icon: "images/wex.png",
      alt: "Pricing Icon"
    },
    {
      id: "interface",
      title: "User-Friendly Interface",
      shortText: "Manage your SMS campaigns effortlessly with our intuitive dashboard.",
      expandedText: "Our platform is designed with user experience in mind, making it easy for you to navigate and manage your campaigns.",
      icon: "images/wex.png",
      alt: "Interface Icon"
    }
  ];

  return (
    <>
      <div className="flex justify-center pt-10 mt-4">
        <div className="w-auto h-auto rounded-full overflow-hidden">
          <img 
            src="images/ourservices.png" 
            alt="Our Services" 
            className="w-full h-full object-cover"
          />
        </div>
      </div>

      <div className="px-2 max-w-screen-xl text-center py-1 mx-auto lg:py-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {serviceCards.map((card) => (
          <div 
            key={card.id}
            className="w-full font-sans max-w-80 pb-6 pt-6 px-6 mx-auto my-2 rounded-lg bg-white border-2 border-transparent shadow-2xl text-center"
          >
            <div className="flex justify-center items-center">
              <img 
                className="h-[40px] w-auto" 
                src={card.icon} 
                alt={card.alt} 
              />
            </div>
            <h1 className="mt-1 mx-2 text-xl font-medium">{card.title}</h1>
            <p className="text-sm text-gray-500 mt-2">
              {card.shortText}
              {visibleSections[card.id] && (
                <span className="block mt-2">
                  {card.expandedText}
                </span>
              )}
            </p>
            <button
              onClick={() => toggleText(card.id)}
              className="text-white mt-3 bg-red-600 hover:bg-red-700 font-medium rounded-3xl text-sm px-4 py-1.5 transition-colors duration-200"
            >
              {visibleSections[card.id] ? "Hide" : "Read More"}
            </button>
          </div>
        ))}
      </div>
    </>
  );
};

export default Aboutusone;