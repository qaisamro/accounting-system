// server/models/index.js
const User = require('./User');
const Customer = require('./Customer');
const Supplier = require('./Supplier');
const Account = require('./Account');
const Invoice = require('./Invoice');
const InvoiceItem = require('./InvoiceItem');
const Payment = require('./Payment');
const Expense = require('./Expense');
const sequelize = require('../config/database');

// Relationships

// Invoice - Customer/Supplier
Invoice.belongsTo(Customer, { foreignKey: 'customerId' });
Invoice.belongsTo(Supplier, { foreignKey: 'supplierId' });

// Invoice - Items
Invoice.hasMany(InvoiceItem, { foreignKey: 'invoiceId', as: 'items' });
InvoiceItem.belongsTo(Invoice, { foreignKey: 'invoiceId' });

// Payments
Payment.belongsTo(Invoice, { foreignKey: 'invoiceId' });
Invoice.hasMany(Payment, { foreignKey: 'invoiceId' });

Payment.belongsTo(Account, { foreignKey: 'accountId' });
Account.hasMany(Payment, { foreignKey: 'accountId' });

// Expenses
Expense.belongsTo(Account, { foreignKey: 'accountId' });
Account.hasMany(Expense, { foreignKey: 'accountId' });

module.exports = {
    User,
    Customer,
    Supplier,
    Account,
    Invoice,
    InvoiceItem,
    Payment,
    Expense,
    sequelize
};
