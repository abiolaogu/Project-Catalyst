// import { TextField } from "@mui/material";
// import Image from "next/image";
// import React, { useEffect } from "react";
// import CustomDomainimage from "@/components/assests/Custom-domain-img.svg";
// import { useDomainCheckStore, useCustomDomainStore } from "@/store/userStore";

// type Props = {};

// const Domainsetup = (props: Props) => {
//   const { checkDomain, error, isChecking } = useCustomDomainStore();

//   const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
//     const value = e.target.value;
//     checkDomain(value);
//   };

//   return (
//     <div className="flex justify-between">
//       <div className="flex flex-col gap-8">
//         <div className="w-2/3">
//           <h1 className="font-semibold text-2xl mb-2">Personal Domain Setup</h1>
//           <p>
//             Choose to use your own domain or a BRIVAS-provided domain. Follow
//             the DNS setup instructions to link your domain successfully.
//           </p>
//         </div>
//         <div>
//           <h1 className="font-semibold mb-2">Domain URL</h1>
//           <div className="w-1/2 h-14">
//             <TextField
//               fullWidth
//               label="Enter domain"
//               onChange={handleInputChange}
//               error={!!error}
//               helperText={error}
//               // disabled={isChecking}
//             />
//             <p className="text-xs mt-4">
//               By Clicking ‘verify’ you represent and warrant that you own or
//               have permission to use all of the content from this domain
//             </p>
//           </div>
//         </div>
//       </div>
//       <div className=" absolute bottom-1 right-2">
//         <Image src={CustomDomainimage} alt="" width={296} height={296} />
//       </div>
//     </div>
//   );
// };

// export default Domainsetup;
