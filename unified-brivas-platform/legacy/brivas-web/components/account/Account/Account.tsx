export default function Card() {
  return (
    <div className="w-full">
      <div className="
        bg-white shadow-lg rounded-lg 
        p-4 sm:p-6 lg:p-8
        w-full 
        min-h-[200px] sm:min-h-[220px] lg:min-h-[247px]
        flex items-center justify-center
      ">
        <form className="w-full max-w-4xl">
          {/* Responsive container for form fields */}
          <div className="
            flex flex-col gap-4
            sm:flex-col sm:gap-6
            lg:flex-row lg:gap-8
            xl:gap-10
            w-full
          ">
            {/* Account ID Input */}
            <div className="flex flex-col flex-1">
              <label 
                htmlFor="accountId" 
                className="
                  text-[#3C3C3C] font-semibold mb-2 
                  text-sm sm:text-base
                  leading-tight
                "
              >
                Account ID
              </label>
              <input
                disabled
                type="text"
                id="accountId"
                name="accountId"
                className="
                  bg-[#8C8C8C24] 
                  p-3 sm:p-4
                  w-full
                  h-[45px] sm:h-[50px]
                  focus:outline-none focus:ring-2 focus:ring-blue-500 
                  text-sm sm:text-base
                  rounded-md
                  border border-gray-200
                  transition-all duration-200
                  placeholder:text-gray-500
                "
                placeholder="Enter Account ID"
              />
            </div>

            {/* Date Input */}
            <div className="flex flex-col flex-1">
              <label 
                htmlFor="creationDate" 
                className="
                  text-[#3C3C3C] font-semibold mb-2 
                  text-sm sm:text-base
                  leading-tight
                "
              >
                Account Creation Date
              </label>
              <input
                disabled
                type="text"
                id="creationDate"
                name="creationDate"
                placeholder="11-11-2024"
                className="
                  bg-[#8C8C8C24] 
                  p-3 sm:p-4
                  w-full
                  h-[45px] sm:h-[50px]
                  focus:outline-none focus:ring-2 focus:ring-blue-500 
                  text-sm sm:text-base
                  rounded-md
                  border border-gray-200
                  transition-all duration-200
                  placeholder:text-gray-500
                "
              />
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}