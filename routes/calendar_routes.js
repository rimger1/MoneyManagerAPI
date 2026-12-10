const express = require('express')
const router = express.Router()
var db = require('../utils/db')
const { tokenCheck } = require('../utils/jwt')

// Get data fro calendar from any table
router.post('/', tokenCheck, (req, res) => {
    const {userId, table, startDate, endDate} = req.body;
    
    if (!table || !startDate || !endDate || !userId) {
        return res.status(400).json({ error: 'Missing required query parameters' });
    }
    if (table !== 'transactions' && table !== 'transfers') {
        return res.status(400).json({ error: 'Invalid table' });
    }
    db.query(`SELECT * FROM ${table} WHERE user_id = ? AND date BETWEEN ? AND ?`, [userId, startDate, endDate], (err, result) => {
        if (err) {
            return res.status(500).json({ error: 'Database query error' });
        }
        return res.status(200).json(result);
    })
})

// kesz

module.exports = router