const { Pool, Client } = require('pg');
const { createTunnel } = require('tunnel-ssh');

const localPort = process.env.MNP_DB_PORT;

(async () => {
    // const localPort = process.env.MNP_DB_PORT;

    const tunnelOptions = {
        autoClose: false
    }

    // Here is where the magic happens...
    const serverOptions = {
        port: localPort
    }; // automatic assign port by OS

    const sshOptions = {
        host: process.env.MNP_SSH_HOST,
        port: process.env.MNP_SSH_PORT,
        username: process.env.MNP_SSH_USER,
        password: process.env.MNP_SSH_PWD,
        keepaliveInterval: 1000,
        readyTimeout: 10000,
    };

    // Note that the forwarding options does not define the srcAddr and srcPort here.
    // to use the server configuration. 
    const forwardOptions = {
        dstAddr: '127.0.0.1',
        dstPort: localPort,
    };

    const [server, client] = await createTunnel(tunnelOptions, serverOptions, sshOptions, forwardOptions);

    // Example how to get the server port information.
    // console.log(`server listen on ${server.address().port}`)

    // const db = new Pool({
    //     host: process.env.MNP_DB_HOST,
    //     user: process.env.MNP_DB_USER,
    //     database: process.env.MNP_DB_NAME,
    //     password: process.env.MNP_DB_PWD,
    //     port: localPort,
    // });

    // const { rows } = await db.query('SELECT max_datetime, src_prefix_out, mnp_prefix, ported_or_not FROM public.mnp limit 200');
    // console.log('rows', rows);

    // return db;
})();

// const db
module.exports = new Pool({
    host: process.env.MNP_DB_HOST,
    user: process.env.MNP_DB_USER,
    database: process.env.MNP_DB_NAME,
    password: process.env.MNP_DB_PWD,
    port: localPort,
});

// const { rows } = await db.query('SELECT max_datetime, src_prefix_out, mnp_prefix, ported_or_not FROM public.mnp limit 200');
// console.log('rows', rows);

// return db;

// exports.mnpConn = run();
// module.exports = run();