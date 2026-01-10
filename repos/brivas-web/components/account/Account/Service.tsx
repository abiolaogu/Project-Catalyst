import React, { useState } from 'react';
import Switch from '@mui/material/Switch';
import MoreHorizIcon from '@mui/icons-material/MoreHoriz';
import ServiceButton from "@/components/account/Account/ServiceButton";
import { Button } from "@/components/ui/button"
import { ChevronDown, MoreVertical } from 'lucide-react'


export default function ServicesPage() {
  // const [checked, setChecked] = React.useState(true);

  const [services, setServices] = useState([
    { id: "a", name: "Service A", enabled: true },
    { id: "b", name: "Service B", enabled: true },
    { id: "c", name: "Service C", enabled: false },
    { id: "d", name: "Service D", enabled: true },
    { id: "e", name: "Service E", enabled: false },
    { id: "f", name: "Service F", enabled: true },
  ])

  const handleChange = (id: string) => {
    const newService = services.map((srv) => {
      if (id === srv.id){
        srv.enabled = !srv.enabled;
        return srv;
      }
      return srv;
    })

    setServices(newService);
  };

  return (
    <div className='w-full flex justify-center px-2 sm:px-4'>
      <div className="shadow-md mt-6 sm:mt-10 rounded-sm w-full max-w-md sm:max-w-lg md:max-w-xl lg:max-w-2xl xl:max-w-3xl h-auto min-h-[400px] p-4 sm:p-6 bg-white">
        <div className="mt-6 sm:mt-10">
          <div className="flex gap-4 ml-2 sm:ml-4">
            <ServiceButton
              placeholder="All Service"
              backgroundColor="#118959"
              textColor="white"
              width={116}
              height={28}
            />
          </div>
          <div className="mt-2 ml-4 sm:ml-8 text-sm text-gray-500">SERVICES</div>
        </div>

        <div className="space-y-4 overflow-x-auto">
          {services.map((service) => (
            <div
              key={service.id}
              className="flex flex-col sm:flex-row sm:items-center justify-between py-3 border-b border-gray-100 last:border-b-0"
            >
              <div className="font-semibold pt-2 sm:pt-5 ml-2 sm:ml-5 text-base sm:text-lg">{service.name}</div>
              <div className="flex items-center gap-2 sm:gap-4 mt-2 sm:mt-0">
                {/* 
                <Switch color='success'
                      checked={service.enabled}
                      value={service.enabled}
                      onChange={() => handleChange(service.id)}
                      inputProps={{ 'aria-label': 'controlled' }}
                    /> */}

                {/* <Switch 
                  color="success"
                  className="small-switch"
                  checked={service.enabled}
                  value={service.enabled}
                  onChange={() => handleChange(service.id)}
                  inputProps={{ 'aria-label': 'controlled' }}
                /> */}

                <Switch defaultChecked size="small" sx={{ color: 'green', '& .Mui-checked': { color: 'green' } }} />
                <MoreHorizIcon className='cursor-pointer' fontSize='medium'/>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}



