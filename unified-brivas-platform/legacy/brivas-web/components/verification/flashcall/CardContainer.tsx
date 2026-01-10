import Image from "next/image";
import bookimg from "/components/assests/books.svg";
import otpimg from "/components/assests/moreimg.svg";
import newsimage from "/components/assests/newsimg.svg";

export default function CardLayout() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 p-8">
      {/* Card 1 */}
      <div className="bg-white shadow-lg rounded-lg overflow-hidden">
        <Image
          src={bookimg} // Update with the path to your image
          alt="Card Image 1"
          width={351}
          height={274}
          className="w-full h-48 object-cover"
        />
        <div className="p-4">
          <h3 className="text-[16px] font-semibold text-center">
            Dev Docs and Guides
          </h3>
          <p className="text-[#000000] text-sm mt-2 text-center">
            Browse our developer documentation to learn how to send messages
            with SMS SDKs and APIs.
          </p>
        </div>
      </div>

      {/* Card 2 */}
      <div className="bg-white shadow-lg rounded-lg overflow-hidden">
        <Image
          src={otpimg} // Update with the path to your image
          alt="Card Image 2"
          width={500}
          height={300}
          className="w-full h-48 object-cover"
        />
        <div className="p-4">
          <h3 className="text-[16px] font-semibold text-center">
            More on Flash Call
          </h3>
          <p className="text-[#000000] text-sm mt-2 text-center">
            Browse our developer documentation to learn how to send messages
            with SMS SDKs and APIs.
          </p>
        </div>
      </div>

      {/* Card 3 */}
      <div className="bg-white shadow-lg rounded-lg overflow-hidden">
        <Image
          src={newsimage} // Update with the path to your image
          alt="Card Image 3"
          width={500}
          height={300}
          className="w-full h-48 object-cover"
        />
        <div className="p-4">
          <h3 className="text-[16px] font-semibold text-center">
            News and Reports
          </h3>
          <p className="text-[#000000] text-sm mt-2 text-center">
            Browse our developer documentation to learn how to send messages
            with SMS SDKs and APIs.
          </p>
        </div>
      </div>
    </div>
  );
}
