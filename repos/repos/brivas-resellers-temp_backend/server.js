const app = require('./src/app');
require('dotenv').config();

const { Sequelize } = require('sequelize');

const sequelize = new Sequelize(process.env.DB_NAME, process.env.DB_USERNAME, process.env.DB_PASSWORD, {
  host: process.env.DB_HOST, port: process.env.DB_PORT,
  dialect:  process.env.DB_CONNECTION,
});
// const sequelizeBrivasDatabase = new Sequelize(process.env.BRIVAS_DB_NAME, process.env.BRIVAS_DB_USERNAME, process.env.BRIVAS_DB_PASSWORD, {
//   host: process.env.BRIVAS_DB_HOST,
//   dialect:  process.env.BRIVAS_DB_CONNECTION,
// });

const PORT = process.env.APP_PORT || 3000;
const URL = process.env.APP_URL || "http://localhost:";

// Database Connection and Server Start
const startServer = async () => {
  try {

    await sequelize.authenticate();
    console.log('Connection to MAIN has been established successfully.');
    // await sequelizeBrivasDatabase.authenticate();
    // console.log('Connection to BRIVAS has been established successfully.');

    await sequelize.sync({ alter: true });
    console.log('MAIN models were synchronized successfully.');
    // await sequelizeBrivasDatabase.sync({ alter: true });
    // console.log('BRIVAS models were synchronized successfully.');

    const server = app.listen(PORT, '0.0.0.0', () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
    // const server = app.listen(PORT, () => {
    //   console.log(`Server running on port ${URL}${PORT}`);
    // });

    process.on('SIGINT', async () => {
      await sequelize.close();
      // await sequelizeBrivasDatabase.close();
      server.close(() => {
        console.log('Server and database connection closed');
        process.exit(0);
      });
    });

  } catch (error) {
    console.error('Unable to start the server:', error);
    process.exit(1);
  }
};

startServer();