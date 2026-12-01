'use strict';

// Wraps an async route so any error it throws gets passed to the next()

exports.asyncHandler = (cb) => {
  return async (req, res, next) => {
    try {
      await cb(req, res, next);
    } catch (error) {
      next(error);
    }
  };
};
