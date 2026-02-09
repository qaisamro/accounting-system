// server/models/Payment.js
const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Payment = sequelize.define('Payment', {
    amount: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
    type: {
        type: DataTypes.ENUM('In', 'Out'), // In for Sale, Out for Purchase/Expense
        allowNull: false
    },
    currency: {
        type: DataTypes.ENUM('ILS', 'USD'),
        defaultValue: 'ILS'
    },
    note: { type: DataTypes.STRING },
});

module.exports = Payment;
