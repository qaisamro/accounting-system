// server/config/database.js
const { Sequelize } = require('sequelize');

const sequelize = new Sequelize(
    process.env.DB_NAME,
    process.env.DB_USER,
    process.env.DB_PASS,
    {
        host: process.env.DB_HOST,
        dialect: 'mysql',
        logging: false, // أوقف عرض الاستعلامات في الكونسول في بيئة الإنتاج
    }
);

module.exports = sequelize;