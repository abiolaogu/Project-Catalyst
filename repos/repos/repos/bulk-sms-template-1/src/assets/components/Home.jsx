import React from 'react'
import { Link} from "react-router-dom";

const Home = () => {
  return (
    <div> <Link to='/home'className="flex items-center ">
    <img className="h-5 w-5 " src="images/home.png" alt="React Jobs" />
    <p className='text-sm pl-3font-bold'>Home</p>
  </Link></div>
  )
}

export default Home