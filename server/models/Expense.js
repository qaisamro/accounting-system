// server/models/Expense.js
const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Expense = sequelize.define('Expense', {
    name: { type: DataTypes.STRING, allowNull: false }, // Category or description
    amount: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
    currency: {
        type: DataTypes.ENUM('ILS', 'USD'),
        defaultValue: 'ILS'
    },
    date: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
    note: { type: DataTypes.STRING },
});

module.exports = Expense;
