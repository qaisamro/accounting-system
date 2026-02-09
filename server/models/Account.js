// server/models/Account.js
const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Account = sequelize.define('Account', {
    name: { type: DataTypes.STRING, allowNull: false },
    type: {
        type: DataTypes.ENUM('Cash', 'Bank', 'Capital'),
        allowNull: false
    },
    balance: {
        type: DataTypes.DECIMAL(10, 2),
        defaultValue: 0.00
    },
    currency: {
        type: DataTypes.ENUM('ILS', 'USD'),
        defaultValue: 'ILS'
    },
});

module.exports = Account;