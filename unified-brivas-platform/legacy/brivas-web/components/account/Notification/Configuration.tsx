import React, { useState } from "react";
import { Filter } from "lucide-react";
import Accordion from '@mui/material/Accordion';
import AccordionActions from '@mui/material/AccordionActions';
import AccordionSummary from '@mui/material/AccordionSummary';
import AccordionDetails from '@mui/material/AccordionDetails';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { Typography } from "@mui/material";

const Configuration = () => {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <h2 className="text-sm font-semibold mb-2">Notifications</h2>
      <p className="text-[#282828] mb-6">
      Stay updated with important alerts, service updates, and account-related messages.
      </p>
      <div className="bg-white rounded-lg shadow-md p-4 w-full">
        <button className="text-sm text-gray-500 mb-2 flex items-center gap-2">
          <Filter className="w-4 h-4" /> Mark all as read
        </button>
        <div className="divide-y divide-gray-200">
          {/* First Notification */}
          <div className="py-4 flex justify-between">
            <div>
              <h3 className="text-sm font-semibold text-[#000000]">
                Account balance
              </h3>
              <p className="text-sm text-[#000000]">
                Your current account balance is <strong>₦0.00</strong>.{" "}
                <a
                  href="#"
                  className="text-[#118959] underline hover:text-[#118959]"
                >
                  Top Up
                </a>{" "}
                your account.
              </p>
            </div>
            <span className="text-sm text-gray-500">4 hours ago</span>
          </div>
          {/* Second Notification */}
          <div className="py-4 flex justify-between">
            <div>
              <h3 className="text-sm font-semibold text-[#000000]">
                Account balance
              </h3>
              <p className="text-sm text-[#000000]">
                Your current account balance is <strong>₦0.00</strong>.{" "}
                <a
                  href="#"
                  className="text-[#118959] underline hover:text-[#118959]"
                >
                  Top Up
                </a>{" "}
                your account.
              </p>
            </div>
            <span className="text-sm text-gray-500">4 hours ago</span>
          </div>
          <div className="py-4">
            <div className="flex items-start justify-between">
              {/* Accordion Section */}
              <Accordion
                sx={{
                  boxShadow: 'none',
                  '&:before': {
                    display: 'none',
                  },
                }}
              >
                <AccordionSummary
                  expandIcon={<ExpandMoreIcon />}
                  aria-controls="panel1-content"
                  id="panel1-header"
                  sx={{
                    flexDirection: 'row-reverse',
                    '& .MuiAccordionSummary-expandIconWrapper': {
                      marginRight: '16px',
                    },
                    '& .MuiAccordionSummary-content': {
                      marginLeft: 0,
                    },
                  }}
                >
                  <Typography>Lorem ipsum</Typography>
                </AccordionSummary>
                <AccordionDetails>
                  <Typography>
                    Lorem ipsum dolor sit amet consectetur. Proin facilisis sapien massa pellentesque est cursus proin.<br />
                    Nunc elit ut orci arcu fermentum aenean morbi eget. Montes at consequat viverra morbi ornare dui magna. Non elit varius in aenean vitae nisi facilisi.
                  </Typography>
                </AccordionDetails>
              </Accordion>

              <div className="ml-8 border:1px solid  w-[100px] h-10">
                <span className="text-sm text-gray-500">4 hours ago</span>
              </div>
            </div>
          </div>
                    
            <button className="mb-10 px-4 py-2 bg-[#118959] text-white text-sm rounded hover:bg-[#118959] w-[92px] h-[28px] flex items-center justify-center">
            Accept
            </button>

          </div>
        </div>
      </div>
    // </div>
  );
};

export default Configuration;
