const express = require('express')
const router = express.Router()
var db = require('../utils/db')

// Get data fro calendar from any table
router.get('/', (req, res) => {
    const { table, startDate, endDate } = req.query;

    if (!table || !startDate || !endDate) {
        return res.status(400).json({ error: 'Missing required query parameters' });
    }
    if (table !== 'transactions' && table !== 'transfers') {
        return res.status(400).json({ error: 'Invalid table' });
    }
    db.query(`SELECT * FROM ${table} WHERE date BETWEEN ? AND ?`, [startDate, endDate], (err, result) => {
        if (err) {
            return res.status(500).json({ error: 'Database error' });
        }
        return res.status(200).json(result);
    })
})

// DONE

module.exports = router