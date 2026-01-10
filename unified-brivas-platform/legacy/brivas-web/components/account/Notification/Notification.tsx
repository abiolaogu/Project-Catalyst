// "use client";

// import Box from "@mui/material/Box";
// import Tabs from "@mui/material/Tabs";
// import Tab from "@mui/material/Tab";
// import React, { useState } from "react";
// import Config from "./NotifyConfig";
// import NotifyConfig from "./NotifyConfig";
// import Configuration from "./Configuration";

// interface TabPanelProps {
//   children?: React.ReactNode;
//   index: number;
//   value: number;
// }

// function CustomTabPanel(props: TabPanelProps) {
//   const { children, value, index, ...other } = props;

//   return (
//     <div
//       role="tabpanel"
//       hidden={value !== index}
//       id={`simple-tabpanel-${index}`}
//       aria-labelledby={`simple-tab-${index}`}
//       {...other}
//     >
//       {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
//     </div>
//   );
// }

// function a11yProps(index: number) {
//   return {
//     id: `simple-tab-${index}`,
//     "aria-controls": `simple-tabpanel-${index}`,
//   };
// }

// export default function NotificationConfiguration() {
//   const [value, setValue] = useState(0);

//   const handleChange = (event: React.SyntheticEvent, newValue: number) => {
//     setValue(newValue);
//   };

//   return (
//     <div className="w-full p-6">
//       <Box sx={{ width: "100%", bgcolor: "" }}>
//         <Tabs
//           value={value}
//           onChange={handleChange}
//           centered
//           textColor="secondary"
//           indicatorColor="secondary"
//           sx={{
//             mt: 2,
//             display: "flex",
//             justifyContent: "center",
//             gap: "2rem",
//           }}
//         >
//           <Tab
//             label="Notification"
//             {...a11yProps(0)}
//             sx={{
//               alignItems: "flex-start", // Move text to the left
//               textTransform: "lowercase", // Make text lowercase
//               fontSize: "0.875rem", // Smaller font size
//             }}
//           />
//           <Tab
//             label="Configuration"
//             {...a11yProps(1)}
//             sx={{
//               alignItems: "flex-start", // Move text to the left
//               textTransform: "lowercase", // Make text lowercase
//               fontSize: "0.875rem", // Smaller font size
//             }}
//           />
//           {/* <Tab label="Account" {...a11yProps(2)} /> */}
//         </Tabs>
//       </Box>
//       <CustomTabPanel value={value} index={0}>
//         <div>
//           {/* Add notification-specific content */}
//           <Configuration />
//         </div>
//       </CustomTabPanel>
//       <CustomTabPanel value={value} index={1}>
//         <div>
//           {/* Add configuration-specific content */}
//           <NotifyConfig />
//         </div>
//       </CustomTabPanel>
//       <CustomTabPanel value={value} index={2}>
//         <div>
//           {/* Add account-specific content */}
//         </div>
//       </CustomTabPanel>
//     </div>
//   );
// }

"use client";

import Box from "@mui/material/Box";
import Tabs from "@mui/material/Tabs";
import Tab from "@mui/material/Tab";
import React, { useState } from "react";
import Config from "./NotifyConfig";
import NotifyConfig from "./NotifyConfig";
import Configuration from "./Configuration";

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function CustomTabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`simple-tabpanel-${index}`}
      aria-labelledby={`simple-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
}

function a11yProps(index: number) {
  return {
    id: `simple-tab-${index}`,
    "aria-controls": `simple-tabpanel-${index}`,
  };
}

export default function NotificationConfiguration() {
  const [value, setValue] = useState(0);

  const handleChange = (event: React.SyntheticEvent, newValue: number) => {
    setValue(newValue);
  };

  return (
    <div className="w-full p-3">
      <Box sx={{ width: "100%" }}>
        <Tabs
          value={value}
          onChange={handleChange}
          textColor="secondary"
          indicatorColor="secondary"
          TabIndicatorProps={{
            style: {
              height: "2px", // Reduced slider size
            },
          }}
          sx={{
            mt: 0,
            alignItems: "flex-start",
          }}
        >
          <Tab
            label="Notification"
            {...a11yProps(0)}
            sx={{
              justifyContent: "flex-start",
              textTransform: "capitalize",
              fontSize: "0.875rem",
              width: "auto",
            }}
          />
          <Tab
            label="Configuration"
            {...a11yProps(1)}
            sx={{
              justifyContent: "flex-start",
              textTransform: "capitalize",
              fontSize: "0.875rem",
              width: "auto",
            }}
          />
        </Tabs>
      </Box>
      <CustomTabPanel value={value} index={0}>
        <div>
          <Configuration />
        </div>
      </CustomTabPanel>
      <CustomTabPanel value={value} index={1}>
        <div>
          <NotifyConfig />
        </div>
      </CustomTabPanel>
    </div>
  );
}
