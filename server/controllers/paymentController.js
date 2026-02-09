// server/controllers/paymentController.js
const { Payment, Invoice, Account, sequelize } = require('../models');

exports.getAll = async (req, res) => {
    try {
        const payments = await Payment.findAll({
            include: [Invoice, Account]
        });
        res.json(payments);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.create = async (req, res) => {
    const t = await sequelize.transaction();
    try {
        const { amount, type, accountId, invoiceId, note, currency } = req.body;

        // Update Account Balance
        const account = await Account.findByPk(accountId, { transaction: t });
        if (!account) throw new Error('Account not found');

        // Validation: Payment currency should match Account currency
        if (currency && account.currency !== currency) {
            throw new Error(`خطأ: عملة الدفعة (${currency}) لا تطابق عملة الحساب (${account.currency})`);
        }

        // Create Payment
        const payment = await Payment.create({ amount, type, accountId, invoiceId, note, currency: currency || account.currency }, { transaction: t });
        if (type === 'In') {
            account.balance = parseFloat(account.balance) + parseFloat(amount);
        } else {
            account.balance = parseFloat(account.balance) - parseFloat(amount);
        }
        await account.save({ transaction: t });

        // If linked to invoice, update invoice paid amount
        if (invoiceId) {
            const invoice = await Invoice.findByPk(invoiceId, { transaction: t });
            invoice.paid = parseFloat(invoice.paid) + parseFloat(amount);
            if (invoice.paid >= invoice.total) {
                invoice.status = 'Paid';
            } else if (invoice.paid > 0) {
                invoice.status = 'Partial';
            }
            await invoice.save({ transaction: t });
        }

        await t.commit();
        res.status(201).json(payment);
    } catch (error) {
        await t.rollback();
        res.status(400).json({ error: error.message });
    }
};

exports.delete = async (req, res) => {
    const t = await sequelize.transaction();
    try {
        const { id } = req.params;
        const payment = await Payment.findByPk(id);
        if (!payment) return res.status(404).json({ error: 'Payment not found' });

        // Reverse Account Balance
        const account = await Account.findByPk(payment.accountId, { transaction: t });
        if (account) {
            if (payment.type === 'In') {
                account.balance = parseFloat(account.balance) - parseFloat(payment.amount);
            } else {
                account.balance = parseFloat(account.balance) + parseFloat(payment.amount);
            }
            await account.save({ transaction: t });
        }

        // Reverse Invoice Paid Amount
        if (payment.invoiceId) {
            const invoice = await Invoice.findByPk(payment.invoiceId, { transaction: t });
            if (invoice) {
                invoice.paid = parseFloat(invoice.paid) - parseFloat(payment.amount);
                if (invoice.paid <= 0) {
                    invoice.status = 'Unpaid';
                    invoice.paid = 0;
                } else if (invoice.paid < invoice.total) {
                    invoice.status = 'Partial';
                }
                await invoice.save({ transaction: t });
            }
        }

        await payment.destroy({ transaction: t });
        await t.commit();
        res.json({ message: "Payment deleted successfully" });
    } catch (error) {
        await t.rollback();
        res.status(500).json({ error: error.message });
    }
};
