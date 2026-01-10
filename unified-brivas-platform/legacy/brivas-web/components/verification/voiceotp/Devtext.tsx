import React from 'react';
import Image from 'next/image';
import line from "@/components/assests/starightLine.svg"

const Devtext = () => {
  return (
    <div>
      <h3 className="text-2xl font-semibold mt-5 ml-5">Developer corner</h3>
      <div className='bg-white'>
      <Image 
        src={line} // Replace with your image path
        alt="Developer Corner Image" 
        width={200} // Set the width you need
        height={150} // Set the height you need
        className="mt-4" // Optional: add margin-top for spacing
      />
      </div>
    </div>
  );
}

export default Devtext;
