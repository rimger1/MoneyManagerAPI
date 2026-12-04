const express = require('express')
const router = express.Router()
const SHA1 = require('sha1')
var db = require('../utils/db')
const { tokenCheck,adminCheck } = require('../utils/jwt')


//all income
router.get('/income', tokenCheck, (req, res) => {
    db.query('SELECT * FROM transactions WHERE type = "income"', (err, result) => {
        if (err) {
            return res.status(500).json({ error: 'Error retrieving income', error: err });
        } else {
            return res.status(200).json(result);
        }
    });
});

//all expenses
router.get('/expenses', tokenCheck, (req, res) => {
    db.query('SELECT * FROM transactions WHERE type = "expense"', (err, result) => {
        if (err) {
            return res.status(500).json({ error: 'Error retrieving expenses', error: err });
        } else {
            return res.status(200).json(result);
        }
    });
});

//total income
router.get('/total-income', tokenCheck, (req, res) => {
    const userID = req.user.id;

    db.query(`SELECT COALESCE(SUM(t.amount), 0) AS total_income
              FROM transactions t
              JOIN wallets w ON w.id = t.wallet_id
              WHERE t.type = 'income' AND w.user_id = ?`, [userID], (err, result) => {
        if (err) {
            console.error('Error retrieving total income:', err);
            return res.status(500).json({ error: 'Internal server error' });
        }

        return res.status(200).json(result[0]);
    });
});

//total expenses
router.get('/total-expenses', tokenCheck, (req, res) => {
    const userID = req.user.id;

    db.query(`SELECT COALESCE(SUM(t.amount), 0) AS total_expenses
              FROM transactions t
              JOIN wallets w ON w.id = t.wallet_id
              WHERE t.type = 'expense' AND w.user_id = ?`, [userID], (err, result) => {
        if (err) {
            console.error('Error retrieving total expenses:', err);
            return res.status(500).json({ error: 'Internal server error' });
        }

        return res.status(200).json(result[0]);
    });
});

//monthly financial result
router.get('/monthly-result', tokenCheck, (req, res) => {
    const userID = req.user.id;
    const year = req.query.year;

    if (year && !/^\d{4}$/.test(year)) {
        return res.status(400).json({ error: 'Invalid year' });
    }

    let sql = `SELECT DATE_FORMAT(t.date, '%Y-%m') AS month,
                      COALESCE(SUM(CASE WHEN t.type = 'income' THEN t.amount ELSE 0 END), 0) AS income,
                      COALESCE(SUM(CASE WHEN t.type = 'expense' THEN t.amount ELSE 0 END), 0) AS expenses,
                      COALESCE(SUM(CASE WHEN t.type = 'income' THEN t.amount ELSE -t.amount END), 0) AS result
               FROM transactions t
               JOIN wallets w ON w.id = t.wallet_id
               WHERE w.user_id = ?`;
    const params = [userID];

    if (year) {
        sql += ' AND YEAR(t.date) = ?';
        params.push(year);
    }

    sql += ' GROUP BY month ORDER BY month';

    db.query(sql, params, (err, result) => {
        if (err) {
            console.error('Error retrieving monthly result:', err);
            return res.status(500).json({ error: 'Internal server error' });
        }

        return res.status(200).json(result);
    });
});

//largest expense
router.get('/largest-expense', tokenCheck, (req, res) => {
    const userID = req.user.id;

    db.query(`SELECT t.*
              FROM transactions t
              JOIN wallets w ON w.id = t.wallet_id
              WHERE t.type = 'expense' AND w.user_id = ?
              ORDER BY t.amount DESC
              LIMIT 1`, [userID], (err, result) => {
        if (err) {
            console.error('Error retrieving largest expense:', err);
            return res.status(500).json({ error: 'Internal server error' });
        }

        if (result.length === 0) {
            return res.status(404).json({ error: 'No expenses found' });
        }

        return res.status(200).json(result[0]);
    });
});

//daily average expense
router.get('/average-daily-expense', tokenCheck, (req, res) => {
    const userID = req.user.id;

    db.query(`SELECT COALESCE(SUM(t.amount) / GREATEST(DATEDIFF(CURDATE(), MIN(DATE(t.date))) + 1, 1), 0) AS average_daily_expense
              FROM transactions t
              JOIN wallets w ON w.id = t.wallet_id
              WHERE t.type = 'expense' AND w.user_id = ?`, [userID], (err, result) => {
        if (err) {
            console.error('Error retrieving average daily expense:', err);
            return res.status(500).json({ error: 'Internal server error' });
        }

        return res.status(200).json(result[0]);
    });
});

//monthly average expense
router.get('/average-monthly-expense', tokenCheck, (req, res) => {
    const userID = req.user.id;

    db.query(`SELECT COALESCE(SUM(t.amount) / GREATEST(TIMESTAMPDIFF(MONTH, DATE_FORMAT(MIN(t.date), '%Y-%m-01'), DATE_FORMAT(CURDATE(), '%Y-%m-01')) + 1, 1), 0) AS average_monthly_expense
              FROM transactions t
              JOIN wallets w ON w.id = t.wallet_id
              WHERE t.type = 'expense' AND w.user_id = ?`, [userID], (err, result) => {
        if (err) {
            console.error('Error retrieving average monthly expense:', err);
            return res.status(500).json({ error: 'Internal server error' });
        }

        return res.status(200).json(result[0]);
    });
});

module.exports = router