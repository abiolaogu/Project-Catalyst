// import Image from 'next/image';

import Image from 'next/image';

interface CardProps {
  title: string;
  description: string;
  imageUrl: string;
  imageBgColor?: string; // Optional background color
  width?: number; // Optional width for card
  height?: number; // Optional height for card
}

const Card: React.FC<CardProps> = ({ 
  title, 
  description, 
  imageUrl, 
  imageBgColor = '',
  width = 351, // Default width
  height = 274  // Default height
}) => {
  return (
    <div 
      className="rounded-lg shadow-lg  pt-5 mt-10"
      style={{ width: `${width}px`, height: `${height}px` }} // Apply width and height
    >
      <div
        className=" mx-auto flex items-center justify-center mt-10 "
        style={{ backgroundColor: imageBgColor }} // Apply background color to image container
      >
        <Image
          src={imageUrl}
          alt={title}
          width={96}
          height={96}
          className="object-cover "
        />
      </div>
      <div className="px-6 py- text-center">
        <h2 className="text-[#000000] font-bold text-[16px] mb-2 font-Work Sans">{title}</h2>
        <p className="text-[#000000] text-base text-[16px]">{description}</p>
      </div>
    </div>
  );
};

export default Card;
