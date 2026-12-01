'use strict';

// load modules
const express = require('express');
const morgan = require('morgan');
const { sequelize } = require('./models');
const userRoutes = require('./routes/users');
const courseRoutes = require('./routes/courses');

// variable for global error logging
const enableGlobalErrorLogging = process.env.ENABLE_GLOBAL_ERROR_LOGGING === 'true';

// create the Express app
const app = express();

// let Express read JSON requests 
app.use(express.json());


app.use(morgan('dev'));

// quick check of database connection 
(async () => {
  try {
    await sequelize.authenticate();
    console.log('Connection to the database was successful!');
  } catch (error) {
    console.error('Error connecting to the database: ', error);
  }
})();

// greeting for the root route
app.get('/', (req, res) => {
  res.json({
    message: 'Welcome to the REST API project!',
  });
});

// Routes
app.use('/api/users', userRoutes);
app.use('/api/courses', courseRoutes);

// send 404 if no other route matched
app.use((req, res) => {
  res.status(404).json({
    message: 'Route Not Found',
  });
});

// setup a global error handler
app.use((err, req, res, next) => {
  if (enableGlobalErrorLogging) {
    console.error(`Global error handler: ${JSON.stringify(err.stack)}`);
  }

  res.status(err.status || 500).json({
    message: err.message,
    error: {},
  });
});

// set up port 
app.set('port', process.env.PORT || 5000);

// start listening to port
const server = app.listen(app.get('port'), () => {
  console.log(`Express server is listening on port ${server.address().port}`);
});
