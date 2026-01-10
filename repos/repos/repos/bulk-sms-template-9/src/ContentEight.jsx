
import { Link } from "react-router-dom";
import helper from "./utils/helper";
const HeroSection = () => {
  const primaryColor = helper.getCookie('primaryColor');
  const resellerName = helper.getCookie('resellerName');
    const secondaryColor = helper.getCookie('secondaryColor');
  return (
    <>
      <div
        className="relative w-full h-screen bg-cover bg-center"
        style={{ backgroundImage: "url('images/dot.png')" }}
      >
        <div className="flex items-center justify-center h-full px-4 md:px-16">
        <div className="text-center">
          <div className="flex items-center justify-center">
            <h1 className="text-4xl font-extrabold mb-4">
              Welcome to
            </h1>
            <h1 className="text-4xl font-extrabold pl-3 mb-4" style={{ color: `${primaryColor}` }}>
              {resellerName}
            </h1>
          </div>
          <p className="font-bold w-8/12 mx-auto text-center mb-6">
            {` Thank you for choosing ${resellerName} as your go-to Bulk SMS provider! We are thrilled to have you on board and are excited to help you connect with your customers in a fast, efficient, and impactful way.`}
          </p>
            <form className="flex justify-center">
            <Link to='/Signup'>  <button
                type="button"
                className="text-sm py-2 font-medium rounded-md text-white  hover:bg-white  focus:z-10 focus:ring-2 w-44  "style={{ background: `${primaryColor}`}}
              >
                Get started
              </button></Link>
            </form>
          </div>
          
        </div>
      
      </div>
      
      
     
    </>
  );
}

export default HeroSection;
