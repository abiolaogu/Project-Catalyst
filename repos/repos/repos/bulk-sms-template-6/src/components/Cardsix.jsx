import Slider from "react-slick";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";

const Cardsix = () => {
  const settings = {
    dots: true,
    infinite: true,
    speed: 500,
    slidesToShow: 1,
    slidesToScroll: 1,
  };

  return (
    <>
      <div className="flex justify-center items-center pt-6">
        <img
          className="h-13 w-auto"
          src="images/why.png"
          alt="React Jobs"
        />
      </div>

      <footer className="mt-1">
        <div className="max-w-screen-xl mx-auto px-4 py-6">
          <div className="flex flex-wrap gap-4 justify-center">
            <div className="flex flex-col items-center justify-center w-full sm:w-auto p-6 bg-indigo-600 text-white shadow-2xl" 
                 style={{ backgroundImage: "url('images/holder.png')", backgroundSize: 'cover', backgroundPosition: 'center', height: '300px', width: '100%', maxWidth: '300px' }}>
              {/* Add your content here */}
            </div>

            <div className="flex items-center justify-center w-full sm:w-auto p-6 bg-white shadow-2xl" 
                 style={{ height: '300px', width: '100%', maxWidth: '300px' }}>
              <div className="w-full">
                <div className="py-16">
                  <Slider {...settings}>
                    <div className="px-2">
                      <div className="flex items-center justify-center">
                        <div className="flex flex-col text-center">
                          <h1 className="text-3xl font-bold mb-2">Professional & Concise</h1>
                          <p className="text-gray-700"> Fast, reliable, affordable Bulk SMS with APIs and analytics for businesses.</p>
                        </div>
                      </div>
                    </div>
                    <div className="px-2">
                      <div className="flex items-center justify-center">
                        <div className="flex flex-col text-center">
                          <h1 className="text-3xl font-bold mb-2">Engaging & Customer-Focused</h1>
                          <p className="text-gray-700">   Easy-to-use SMS platform for instant, secure messaging and global engagement.</p>
                        </div>
                      </div>
                    </div>
                    <div className="px-2">
                      <div className="flex items-center justify-center">
                        <div className="flex flex-col text-center">
                          <h1 className="text-3xl font-bold mb-2">Tech-Savvy & API-Focused</h1>
                          <p className="text-gray-700"> API-driven SMS with instant delivery, scalability, and analytics for tech-focused businesses.</p>
                        </div>
                      </div>
                    </div>
                  </Slider>
                </div>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </>
  );
};

export default Cardsix;
