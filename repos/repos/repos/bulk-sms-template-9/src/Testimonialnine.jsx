import React from 'react';
import Slider from 'react-slick';
import 'slick-carousel/slick/slick.css';
import 'slick-carousel/slick/slick-theme.css';
import helper from './utils/helper';
const Testimonialnine = () => {
    const settings = {
        dots: true,
        infinite: true,
        speed: 500,
        slidesToShow: 1,
        slidesToScroll: 1,
    };
    const resellerName = helper.getCookie('resellerName');

    return (
        <>
    <h1 className='text-center text-3xl  pt-6 mt-4 font-bold'>What our Client Have To Say</h1>
        <div className="flex items-center justify-center mt-6 mb-6 bg-white">
            <div className="max-w-lg w-full p-4 border-2 shadow-2xl text-center rounded-lg bg-white">
                <div className="bg-white py-16">
                    <div className="max-w-screen-xl mx-auto px-4">
                        <Slider {...settings}>
                            <div className="px-2">
                                <div className="flex flex-col items-center justify-center">
                                    <img
                                        src="images/Ellipse 12.png"
                                        alt="Profile"
                                        className="w-20 h-20 md:w-24 md:h-24 rounded-full mb-4"
                                    />
                                    <h1 className="text-3xl font-bold mb-2 text-center">Testimonial</h1>
                                    <p className="text-gray-700 text-center">
                                    The real-time analytics and seamless API integration have made our campaigns more efficient and effective.
                                    </p>
                                </div>
                            </div>
                            <div className="px-2">
                                <div className="flex flex-col items-center justify-center">
                                    <img
                                        src="images/Ellipse 12.png"
                                        alt="Profile"
                                        className="w-20 h-20 md:w-24 md:h-24 rounded-full mb-4"
                                    />
                                    <h1 className="text-3xl font-bold mb-2 text-center">Testimonial</h1>
                                    <p className="text-gray-700 text-center">
                                    Their API integration made automation seamless for our business. Now, we send instant notifications and updates effortlessly!
                                    </p>
                                </div>
                            </div>
                            <div className="px-2">
                                <div className="flex flex-col items-center justify-center">
                                    <img
                                        src="images/Ellipse 12.png"
                                        alt="Profile"
                                        className="w-20 h-20 md:w-24 md:h-24 rounded-full mb-4"
                                    />
                                    <h1 className="text-3xl font-bold mb-2 text-center">Testimonial</h1>
                                    <p className="text-gray-700 text-center">
                                    {`Highly recommend ${resellerName} to any business looking to elevate their communication strategy!"`}
                                    </p>
                                </div>
                            </div>
                        </Slider>
                    </div>
                </div>
            </div>
        </div>
        </>
    );
}

export default Testimonialnine;
