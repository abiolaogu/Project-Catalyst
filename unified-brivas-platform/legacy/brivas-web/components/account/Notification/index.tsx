import React from 'react'
import NotificationConfig from './Notification'
import Notificationtext from './NotificationText'
type Props = {}

function Notification({}: Props) {
  return (
    <div>
        {/* <Notificationtext/> */}
        <NotificationConfig/>
    </div>
  )
}

export default Notification