#!/bin/bash
set -e

# Initialize the database
superset db upgrade

# Create an admin user
superset fab create-admin \
    --username admin \
    --firstname Admin \
    --lastname User \
    --email admin@brivas.io \
    --password admin \
    --params option.p_bcrypt_log_rounds=4

# Create default roles and permissions
superset init

# Start the server
/usr/bin/run-server.sh
