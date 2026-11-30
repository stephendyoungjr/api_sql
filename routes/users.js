'use strict';

const express = require('express');
const { asyncHandler } = require('../middleware/async-handler');
const { authenticateUser } = require('../middleware/auth-user');
const { User } = require('../models');

const router = express.Router();

// GET /api/users - returns the logged in user (minus the private stuff)
router.get('/', authenticateUser, asyncHandler(async (req, res) => {
  const { id, firstName, lastName, emailAddress } = req.currentUser;
  res.status(200).json({ id, firstName, lastName, emailAddress });
}));

// POST /api/users - creates a new user
router.post('/', asyncHandler(async (req, res) => {
  try {
    // only grab the fields we actually want, so nobody can sneak in an id
    const { firstName, lastName, emailAddress, password } = req.body;
    await User.create({ firstName, lastName, emailAddress, password });

    res.status(201).location('/').end();
  } catch (error) {
    if (error.name === 'SequelizeValidationError' || error.name === 'SequelizeUniqueConstraintError') {
      const errors = error.errors.map((err) => err.message);
      res.status(400).json({ errors });
    } else {
      throw error;
    }
  }
}));

module.exports = router;
