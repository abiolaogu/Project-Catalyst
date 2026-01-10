# BRIVAS-API

BRIVAS-API was built using node.js v21.7.1

## Install NodeJs

For linux, click on this link to setup nodejs 

```
https://www.digitalocean.com/community/tutorials/how-to-install-node-js-on-ubuntu-20-04
```

For windows,

```
https://nodejs.org/en/download/prebuilt-installer/current
```



For a new setup, clone the project using 
```git clone  https://github.com/billyronks/brivas-api.git ```

After cloning, navigate in to the ```brivas-api``` directory

```
cd brivas-api
```

and run to install all packages and dependencies used during development process.
```
npm install
```

if by chance, during the installation of dependencies, a prompt comes up to install peer dependencies one at a time,  kindly use the ```nvm```  package manager to switch to a more recent version of nodejs.

then install pm2, to run processes at the same time.

# UPCOMING FEATURES
1. Sending Personalized messages per number in bulk via json and CSV


# DEV flows
the flow below is what is used for making changes to the BRIVAS-API codebase to reduce errors and keep track of changes and features made before running them in production.

{other branches -> staging -> main}


