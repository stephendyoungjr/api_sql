'use strict';

const express = require('express');
const { asyncHandler } = require('../middleware/async-handler');
const { authenticateUser } = require('../middleware/auth-user');
const { Course, User } = require('../models');

const router = express.Router();

// the same query options get used for both GET routes
const courseQuery = {
  attributes: { exclude: ['createdAt', 'updatedAt'] },
  include: [{
    model: User,
    as: 'user',
    attributes: { exclude: ['password', 'createdAt', 'updatedAt'] },
  }],
};

// sends a 400 with the validation messages 
function handleValidationError(error, res) {
  if (error.name === 'SequelizeValidationError' || error.name === 'SequelizeUniqueConstraintError') {
    const errors = error.errors.map((err) => err.message);
    return res.status(400).json({ errors });
  }
  throw error;
}

// GET /api/courses all courses
router.get('/', asyncHandler(async (req, res) => {
  const courses = await Course.findAll(courseQuery);
  res.status(200).json(courses);
}));

// GET /api/courses/:id a course 
router.get('/:id', asyncHandler(async (req, res) => {
  const course = await Course.findByPk(req.params.id, courseQuery);

  if (course) {
    res.status(200).json(course);
  } else {
    res.status(404).json({ message: 'Course not found' });
  }
}));

// POST /api/courses creates a course owned by the logged in user
router.post('/', authenticateUser, asyncHandler(async (req, res) => {
  try {
    const { title, description, estimatedTime, materialsNeeded } = req.body;

    // the owner always comes from the login, never from the request body
    const course = await Course.create({
      title,
      description,
      estimatedTime,
      materialsNeeded,
      userId: req.currentUser.id,
    });

    res.status(201).location(`/api/courses/${course.id}`).end();
  } catch (error) {
    handleValidationError(error, res);
  }
}));

// PUT /api/courses/:id updates a course, owner only
router.put('/:id', authenticateUser, asyncHandler(async (req, res) => {
  const course = await Course.findByPk(req.params.id);

  if (!course) {
    return res.status(404).json({ message: 'Course not found' });
  }

  // you can only touch your own courses
  if (course.userId !== req.currentUser.id) {
    return res.status(403).json({ message: 'You can only edit courses you own' });
  }

  try {
    const { title, description, estimatedTime, materialsNeeded } = req.body;

//sequelize ignored undefined
    const changes = { title: title ?? null, description: description ?? null };
    if (estimatedTime !== undefined) changes.estimatedTime = estimatedTime;
    if (materialsNeeded !== undefined) changes.materialsNeeded = materialsNeeded;

    await course.update(changes);
    res.status(204).end();
  } catch (error) {
    handleValidationError(error, res);
  }
}));




// DELETE /api/courses/:id deletes a course, owner only
// router.delete('/:id', authenticateUser, asyncHandler(async (req, res) => {
//   const course = await Course.findByPk(req.params.id);

router.delete('/:id', authenticateUser, asyncHandler(async (req, res) => {
  const course = await Course.findByPk(req.params.id);
  

  if (!course) {
    return res.status(404).json({ message: 'Course not found' });
  }

  if (course.userId !== req.currentUser.id) {
    return res.status(403).json({ message: 'You can only delete courses you own' });
  }

  await course.destroy();
  res.status(204).end();
}));

module.exports = router;
