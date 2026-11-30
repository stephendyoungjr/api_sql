'use strict';

// Wraps an async route so any error it throws gets passed to next()
// instead of crashing the request. Saves us a try/catch in every route.
exports.asyncHandler = (cb) => {
  return async (req, res, next) => {
    try {
      await cb(req, res, next);
    } catch (error) {
      next(error);
    }
  };
};
