import React from 'react'
import helper from '../utils/helper'
const Bannertwo = () => {
  const primaryColor = helper.getCookie('primaryColor');
  return (
 <>
    <div className=""  style={{ background: `${primaryColor}`   }}>
        <div class="px-4 ml-20 mt-0 mx-2 max-w-screen-xl text-center py-9 lg:py-9">
          <img class="h-13 w-auto " src="images/world.png" alt="React Jobs" />
        </div>
      </div>
 </>
  )
}

export default Bannertwo