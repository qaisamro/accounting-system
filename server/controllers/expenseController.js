// server/controllers/expenseController.js
const { Expense, Account, sequelize } = require('../models');

exports.getAll = async (req, res) => {
    try {
        const expenses = await Expense.findAll({
            include: [Account]
        });
        res.json(expenses);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.create = async (req, res) => {
    const t = await sequelize.transaction();
    try {
        const { name, amount, accountId, note, currency } = req.body;

        // Update Account Balance
        const account = await Account.findByPk(accountId, { transaction: t });
        if (!account) throw new Error('Account not found');

        // Validation: Expense currency should match Account currency
        if (currency && account.currency !== currency) {
            throw new Error(`خطأ: عملة المصروف (${currency}) لا تطابق عملة الحساب (${account.currency})`);
        }

        // Create Expense
        const expense = await Expense.create({ name, amount, accountId, note, currency: currency || account.currency }, { transaction: t });
        account.balance = parseFloat(account.balance) - parseFloat(amount);
        await account.save({ transaction: t });

        await t.commit();
        res.status(201).json(expense);
    } catch (error) {
        await t.rollback();
        res.status(400).json({ error: error.message });
    }
};

exports.delete = async (req, res) => {
    const t = await sequelize.transaction();
    try {
        const { id } = req.params;
        const expense = await Expense.findByPk(id);
        if (!expense) return res.status(404).json({ error: 'Expense not found' });

        // Reverse Account Balance
        const account = await Account.findByPk(expense.accountId, { transaction: t });
        if (account) {
            account.balance = parseFloat(account.balance) + parseFloat(expense.amount);
            await account.save({ transaction: t });
        }

        await expense.destroy({ transaction: t });
        await t.commit();
        res.json({ message: "Expense deleted successfully" });
    } catch (error) {
        await t.rollback();
        res.status(500).json({ error: error.message });
    }
};
