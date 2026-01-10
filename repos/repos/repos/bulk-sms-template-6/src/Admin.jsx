import React, { useState } from 'react';
import Sidebar from './assets/dashboard/components/Sidebar';
import Display from './assets/dashboard/DisplayScreen';
import Compose from './assets/dashboard/components/Compose';
import SenderID from './assets/dashboard/components/SenderID';
import Contacts from './assets/dashboard/components/Contacts';
import Templates from './assets/dashboard/components/Templates';
import Analytics from './assets/dashboard/components/Analytics';
import Purchase from './assets/dashboard/components/Purchase';
import Settings from './assets/dashboard/components/Settings';
import PendingRequest from './assets/dashboard/components/PendingRequest';


const Admin = () => {
    const [activeComponent, setActiveComponent] = useState('display');
    const [expanded, setExpanded] = useState(false);

    const renderComponent = () => {
        switch (activeComponent) {
            case 'compose': return <Compose />;
            case 'sender-id': return <SenderID />;
            case 'pendingRequest': return <PendingRequest />;
            case 'contacts': return <Contacts />;
            case 'templates': return <Templates />;
            case 'analytics': return <Analytics />;
            case 'purchase': return <Purchase />;
            case 'settings': return <Settings />;
          
            default: return <Display />;
        }
    };

    return (
        <div className='flex h-screen bg-white'>
            <Sidebar setActiveComponent={setActiveComponent} />
            <div className={`flex-1 p-6  overflow-auto ${expanded ? "" : "ml-12"}`}>
                {renderComponent()}
            </div>
        </div>
    );
};

export default Admin;