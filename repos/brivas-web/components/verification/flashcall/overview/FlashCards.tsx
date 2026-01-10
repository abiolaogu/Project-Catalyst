import Image from 'next/image';
import userimg from "/components/assests/verifyimg.svg";
import secureimg from "/components/assests/securityimg.svg";
import seamimage from "/components/assests/seamimg.svg";

function Flashcards() {
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 lg:gap-8">
        {/* Card 1 */}
        <div className="bg-white shadow-lg rounded-lg overflow-hidden flex flex-col h-full transition-transform duration-300 hover:scale-105">
          <div className="relative w-full h-40 sm:h-48">
            <Image
              src={userimg}
              alt="User Authentication"
              fill
              className="object-cover"
              sizes="(max-width: 640px) 100vw, (max-width: 768px) 50vw, 33vw"
            />
          </div>
          <div className="p-3 sm:p-4 flex-grow flex flex-col justify-center">
            <h3 className="text-lg font-semibold text-center mb-2">User Authentication</h3>
            <p className="text-gray-800 text-sm sm:text-base text-center">
              Verifies users' phone numbers during registration or login with an automatic, unanswered call.
            </p>
          </div>
        </div>

        {/* Card 2 */}
        <div className="bg-white shadow-lg rounded-lg overflow-hidden flex flex-col h-full transition-transform duration-300 hover:scale-105">
          <div className="relative w-full h-40 sm:h-48">
            <Image
              src={secureimg}
              alt="Fraud Prevention"
              fill
              className="object-cover"
              sizes="(max-width: 640px) 100vw, (max-width: 768px) 50vw, 33vw"
            />
          </div>
          <div className="p-3 sm:p-4 flex-grow flex flex-col justify-center">
            <h3 className="text-lg font-semibold text-center mb-2">Fraud Prevention</h3>
            <p className="text-gray-800 text-sm sm:text-base text-center">
              Enhances security by confirming the user has access to the registered phone number.
            </p>
          </div>
        </div>

        {/* Card 3 */}
        <div className="bg-white shadow-lg rounded-lg overflow-hidden flex flex-col h-full transition-transform duration-300 hover:scale-105">
          <div className="relative w-full h-40 sm:h-48">
            <Image
              src={seamimage}
              alt="Seamless User Experience"
              fill
              className="object-cover"
              sizes="(max-width: 640px) 100vw, (max-width: 768px) 50vw, 33vw"
            />
          </div>
          <div className="p-3 sm:p-4 flex-grow flex flex-col justify-center">
            <h3 className="text-lg font-semibold text-center mb-2">Seamless User Experience</h3>
            <p className="text-gray-800 text-sm sm:text-base text-center">
              The process is quick, happens in the background, and requires no manual input for a smooth user experience.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Flashcards;