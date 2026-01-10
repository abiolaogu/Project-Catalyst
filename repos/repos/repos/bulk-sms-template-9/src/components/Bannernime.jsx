/**
 * Bannernine component
 *
 * A React component that renders a banner image.
 *
 * @returns {React.ReactElement} A React element representing the banner.
 *
 * @example
 * ```
 * import React from 'react';
 * import Bannernine from './Bannernine';
 *
 * const App = () => {
 *   return (
 *     <div>
 *       <Bannernine />
 *     </div>
 *   );
 * };
 * ```
 */
import React from 'react';

const Bannernine = () => {
  return (
    <>
      <div className="flex justify-center pt-0">
        <div className="w-auto h-auto overflow-hidden">
          <img
            src="images/Frame 42.png"
            alt="Placeholder"
          />
        </div>
      </div>
    </>
  );
};

export default Bannernine;