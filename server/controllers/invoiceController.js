// server/controllers/invoiceController.js
const { Invoice, InvoiceItem, Customer, Supplier, sequelize } = require('../models');

exports.getAll = async (req, res) => {
    try {
        const invoices = await Invoice.findAll({
            include: [
                { model: Customer, attributes: ['name'] },
                { model: Supplier, attributes: ['name'] },
                { model: InvoiceItem, as: 'items' }
            ]
        });
        res.json(invoices);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.create = async (req, res) => {
    const t = await sequelize.transaction();
    try {
        console.log('Creating Invoice with data:', req.body);
        const { items, ...invoiceData } = req.body;
        const invoice = await Invoice.create(invoiceData, { transaction: t });

        if (items && items.length > 0) {
            const itemsWithId = items.map(item => ({ ...item, invoiceId: invoice.id }));
            await InvoiceItem.bulkCreate(itemsWithId, { transaction: t });
        }

        await t.commit();
        res.status(201).json(invoice);
    } catch (error) {
        console.error('Error creating invoice:', error);
        await t.rollback();
        res.status(400).json({ error: error.message });
    }
};

exports.getById = async (req, res) => {
    try {
        const invoice = await Invoice.findByPk(req.params.id, {
            include: [
                { model: Customer },
                { model: Supplier },
                { model: InvoiceItem, as: 'items' }
            ]
        });
        if (!invoice) return res.status(404).json({ error: 'Invoice not found' });
        res.json(invoice);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.update = async (req, res) => {
    const t = await sequelize.transaction();
    try {
        const { id } = req.params;
        const { items, ...invoiceData } = req.body;

        // 1. Update Invoice Details
        await Invoice.update(invoiceData, { where: { id }, transaction: t });

        // 2. Update Items (Delete all and recreate)
        if (items && items.length > 0) {
            await InvoiceItem.destroy({ where: { invoiceId: id }, transaction: t });
            const itemsWithId = items.map(item => ({ ...item, invoiceId: id }));
            await InvoiceItem.bulkCreate(itemsWithId, { transaction: t });
        }

        // 3. Recalculate Totals (Optional but good for consistency, though we trust frontend values usually)
        // Here we just commit because frontend sends calculated totals.

        await t.commit();
        res.json({ message: "Invoice updated successfully" });
    } catch (error) {
        await t.rollback();
        console.error('Update Error:', error);
        res.status(400).json({ error: error.message });
    }
};

exports.updateStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status, paid } = req.body;
        await Invoice.update({ status, paid }, { where: { id } });
        res.json({ message: "Invoice updated successfully" });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

exports.delete = async (req, res) => {
    const t = await sequelize.transaction();
    try {
        const { id } = req.params;
        // Delete items first
        await InvoiceItem.destroy({ where: { invoiceId: id }, transaction: t });
        // Delete invoice
        await Invoice.destroy({ where: { id }, transaction: t });

        await t.commit();
        res.json({ message: "Invoice deleted successfully" });
    } catch (error) {
        await t.rollback();
        res.status(400).json({ error: error.message });
    }
};
