import React from 'react';

const RadioButtonSelect: React.FC = () => {
  return (
    <div className="flex items-center border border-neutral-500 rounded-full overflow-hidden w-fit">
      {/* Left section with radio button */}
      <label className="flex items-center px-4 space-x-2 border-r border-neutral-500 h-[35px]">
        <input type="radio" name="enable" className="appearance-none h-4 w-4 border border-gray-300 rounded-full checked:bg-green-500 checked:border-transparent focus:outline-none" />
        <span>Enable</span>
      </label>

      {/* Middle divider */}
      <div className="w-[1px] h-[35px] bg-neutral-500"></div>

      {/* Right section with select dropdown */}
      <select name="numbers" id="numbers" className="px-4 bg-white h-[35px] border-l border-neutral-500 ">
        <option value="1">1</option>
        <option value="2">2</option>
        <option value="3">3</option>
        <option value="4">4</option>
      </select>
    </div>
  );
};

export default RadioButtonSelect;
