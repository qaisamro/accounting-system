// server/models/Invoice.js
const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Invoice = sequelize.define('Invoice', {
    type: {
        type: DataTypes.ENUM('Sale', 'Purchase'),
        allowNull: false
    },
    total: {
        type: DataTypes.DECIMAL(10, 2),
        defaultValue: 0.00
    },
    paid: {
        type: DataTypes.DECIMAL(10, 2),
        defaultValue: 0.00
    },
    status: {
        type: DataTypes.ENUM('Paid', 'Partial', 'Unpaid'),
        defaultValue: 'Unpaid'
    },
    discount: {
        type: DataTypes.DECIMAL(10, 2),
        defaultValue: 0.00
    },
    tax: {
        type: DataTypes.DECIMAL(10, 2),
        defaultValue: 0.00
    },
    currency: {
        type: DataTypes.ENUM('ILS', 'USD'),
        defaultValue: 'ILS'
    },
});

module.exports = Invoice;
