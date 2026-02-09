// server/models/InvoiceItem.js
const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const InvoiceItem = sequelize.define('InvoiceItem', {
    name: { type: DataTypes.STRING, allowNull: false },
    qty: { type: DataTypes.DECIMAL(10, 2), defaultValue: 1.00 },
    price: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
    total: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
});

module.exports = InvoiceItem;
