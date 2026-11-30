'use strict';

const auth = require('basic-auth');
const bcrypt = require('bcryptjs');
const { User } = require('../models');

// Checks the email/password from the Authorization header.
// If they're good, the user gets attached to the request as req.currentUser.
// If not, we stop right here with a 401.
exports.authenticateUser = async (req, res, next) => {
  let message;

  // pull the credentials out of the Authorization header
  // (parse works on the raw header string, so it behaves the same across basic-auth versions)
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
