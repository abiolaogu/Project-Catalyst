import React from 'react'
import ProfileCard from '../ProfileCard'
import ProfileDetails from '../ProfileDetails'
import Herotext from '../HeroText'

type Props = {}

const Profile = (props: Props) => {
  return (
    <div>
     
        <ProfileCard/>
        <ProfileDetails/>
    </div>
  )
}

export default Profile