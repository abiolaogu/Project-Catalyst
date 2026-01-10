import { Link } from "react-router-dom";

import helper from "../utils/helper";
const Headerone = () => {
  const resellerName = helper.getCookie('resellerName');
  return (
    <>
      <div className="relative w-full bg-cover  mt-16 pt-12 bg-center" style={{ backgroundImage: "url('images/Bgone.png')" }}>
        <div className="max-w-screen-xl mx-auto px-4 py-4 flex flex-col md:flex-row items-center justify-center">
          <div className="md:w-1/2 md:mr-4 flex flex-col justify-center items-center text-center md:items-start md:text-left">
            <h1 className="text-4xl ml-6 font-extrabold text-white mb-2">Welcome</h1>
            <h1 className="text-2xl text-white font-semibold ml-6 mb-2">{`Welcome to ${resellerName}, your go-to solution for reliable, efficient, and cost-effective bulk SMS services. Whether you're looking to enhance your marketing efforts, improve customer engagement, or simply keep your audience informed,${resellerName} has you come to serve.`}</h1>
            <form className="w-full max-w-md ml-6 flex space-x-2">
              <input
                type="email"
                className="text-red-400 rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2 dark:bg-white dark:border-gray-600 dark:placeholder-gray-300"
                placeholder="Email address"
              />
              <button
                type="button"
                className="px-2 py-2 text-sm font-medium text-white bg-secondary rounded-lg hover:bg-white hover:text-red-400 focus:z-10 focus:ring-2 w-44 0 "
                style={{ border: "1px solid green" }}
              >
                <Link to='/SignUp'>Sign up</Link>
              </button>
            </form>
          </div>
          <div className="md:w-1/2 md:ml-4 flex justify-center">
            <div className="w-auto h-auto rounded-full overflow-hidden">
              <img
                src="images/Chat.png"
                alt="Placeholder"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </div>
    </>
  )
}

export default Headerone