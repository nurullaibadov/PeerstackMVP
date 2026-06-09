'use strict';

const { DataTypes } = require('sequelize');

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.addColumn('users', 'facePhoto', {
      type: DataTypes.STRING,
      allowNull: true,
      comment: 'Path to uploaded face photo for Student Card and Face ID'
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.removeColumn('users', 'facePhoto');
  }
};
