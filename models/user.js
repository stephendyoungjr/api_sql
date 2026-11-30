'use strict';

const { Model } = require('sequelize');
const bcrypt = require('bcryptjs');

module.exports = (sequelize, DataTypes) => {
  class User extends Model {
    static associate(models) {
      // one user can teach a bunch of courses
      User.hasMany(models.Course, {
        as: 'courses',
        foreignKey: {
          fieldName: 'userId',
          allowNull: false,
        },
      });
    }
  }

  User.init({
    firstName: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        notNull: { msg: 'Please provide a first name' },
        notEmpty: { msg: 'Please provide a first name' },
      },
    },
    lastName: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        notNull: { msg: 'Please provide a last name' },
        notEmpty: { msg: 'Please provide a last name' },
      },
    },
    emailAddress: {
      type: DataTypes.STRING,
      allowNull: false,
      // the unique constraint is also enforced by the database itself
      unique: { msg: 'That email address is already in use' },
      validate: {
        notNull: { msg: 'Please provide an email address' },
        notEmpty: { msg: 'Please provide an email address' },
        isEmail: { msg: 'Please provide a valid email address' },
      },
    },
    password: {
      type: DataTypes.STRING,
      allowNull: false,
      // Hash the password as soon as it's set so the plain text never gets
      // saved. If the value is empty we skip setting it, which lets the
      // notNull check below catch it and send back a proper error.
      set(val) {
        if (val) {
          this.setDataValue('password', bcrypt.hashSync(val, 10));
        }
      },
      validate: {
        notNull: { msg: 'Please provide a password' },
      },
    },
  }, {
    sequelize,
    modelName: 'User',
  });

  return User;
};
