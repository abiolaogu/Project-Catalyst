import { createBrowserRouter, RouterProvider } from "react-router-dom";
import Admin from './Admin.jsx';
import DisplayScreen from './assets/dashboard/DisplayScreen.jsx';
import SenderID from './assets/dashboard/components/SenderID.jsx';
import PendingRequest from './assets/dashboard/components/PendingRequest.jsx';
import VerifyEmail from './Verify.jsx';
import Resetpassword from "./Resetpassword.jsx";
import helper from "./utils/helper.js";
import Signione from './Signione.jsx'
import Signuone from './Signuone.jsx'
import './index.css';
import { useEffect } from "react";
import { api } from "./utils/api.js";
import { useState } from "react";
import { CircularProgress } from "@mui/material";
import Templateseven from "./Templateseven.jsx";

const Index = () => {
    const [isLoading, setIsLoading] = useState(true)

    const router = createBrowserRouter([
        {
            path: "/",
            element:<Templateseven/>
          },
        
          {
            path: "/SignUp",
            element:<Signuone/>
          },
          {
            path: "/SignIn",
            element:<Signione/>
          },
          {
            path: "/home",
            element:<Templateseven/>
          },
        
          {
            path: "/Admin-Dashboard",
            element: <Admin />,
          },
          {
            path: "/Display",
            element: <DisplayScreen />,
          },
          {
            path: "/SenderID",
            element: <SenderID />,
          },
          {
            path: "/PendingRequest",
            element: <PendingRequest />,
          },
          {
            path: "/PendingRequest",
            element: <PendingRequest />,
          },
          {
            path: "/verify",
            element: <VerifyEmail />,
        },
        {
            path: "/reset-password",
            element: <Resetpassword/>,
        },
    ]);

    useEffect(() => {
        getTemplateProps();
    }, []);

    const getTemplateProps = async () => {
      try {
          const response = await api.get('/reseller-template');
          const data = await response.json();
          // console.log(data.template);

          if (data?.template) {
              document.cookie = `primaryColor=${data?.template?.primaryColor}`; //#3b82f6
              document.cookie = `secondaryColor=${data?.template?.secondaryColor}`;
              document.cookie = `resellerName=${data?.template?.resellerName}`;
              document.cookie = `aboutUs=${data?.template?.aboutUs}`;
              document.cookie = `supportMail=${data?.template?.supportMail}`;
              document.cookie = `smLinks=${data?.template?.smLinks}`;
              document.cookie = `copy=${data?.template?.copy}`;
              document.cookie = `introText=${data?.template?.introText}`;
              document.cookie = `physicalAddress=${data?.template?.physicalAddress}`;
              document.cookie = `supportPhoneNumber=${data?.template?.supportPhoneNumber}`;
              document.cookie = `title=${data?.template?.title}`;
              document.cookie = `twitterLink=${data?.template?.twitterLink}`;
              document.cookie = `instagramLink=${data?.template?.instagramLink}`;
              document.cookie = `facebookLink=${data?.template?.facebookLink}`;
              setIsLoading(false);

              document.title = data?.template?.title;
          }
      }
      catch (err) {}
      finally {}
  }

  if (isLoading) {
      return (
          <div style={{
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              height: '100vh', // Full viewport height
          }}>
              <CircularProgress />
          </div>
      );
  }

  return <RouterProvider router={router} />;
}

export default Index;