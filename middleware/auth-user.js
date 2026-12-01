'use strict';

const auth = require('basic-auth');
const bcrypt = require('bcryptjs');
const { User } = require('../models');

// Checks the email/password from the Authorization header
exports.authenticateUser = async (req, res, next) => {
  let message;

  // get credentials out of the Authorization header
  const credentials = auth.parse(req.get('Authorization') || '');

  if (credentials && credentials.name && credentials.pass) {
    const user = await User.findOne({ where: { emailAddress: credentials.name } });

    if (user) {
      const authenticated = bcrypt.compareSync(credentials.pass, user.password);

      if (authenticated) {
        req.currentUser = user;
      } else {
        message = 'Authentication failed';
      }
    } else {
      message = 'User not found';
    }
  } else {
    message = 'Auth header not found';
  }

  if (message) {
    // log the real reason for us, but keep the response generic
    console.warn(message);
    res.status(401).json({ message: 'Access Denied' });
  } else {
    next();
  }
};
