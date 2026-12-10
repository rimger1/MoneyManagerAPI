const express = require('express')
const router = express.Router()
var db = require('../utils/db')
const { tokenCheck } = require('../utils/jwt')

// GET TRANSACTIONS
router.get('/', tokenCheck, (req, res) => {
    const userID = req.body.user_id;

    db.query('SELECT * FROM transactions WHERE user_id = ?', [userID], (err, results) => {
        if (err) {
            console.error('Error fetching transactions:', err)
            return res.status(500).json({ error: 'Internal server error' })
        }

        if (results.length === 0) {
            return res.status(404).json({ error: 'No transactions found' })
        }

        return res.status(200).json(results)
    })
})

// GET TRANSACTIONS BY ID
router.get('/:id', tokenCheck, (req, res) => {
    const { id } = req.params;
    const userID = req.body.user_id;
    
    db.query('SELECT * FROM transactions WHERE id = ? AND user_id = ?', [id, userID], (err, results) => {
        if (err) {
            console.error('Error fetching transactions by ID:', err)
            return res.status(500).json({ error: 'Internal server error' })
        }

        if (results.length === 0) {
            return res.status(404).json({ error: 'No transactions found for this ID' })
        }

        return res.status(200).json(results)
    })
})

// GET TRANSACTIONS BY WALLET ID
router.get('/wallet/:wallet_id', tokenCheck, (req, res) => {
    const { wallet_id } = req.params;
    const userID = req.body.user_id;

    db.query('SELECT * FROM transactions WHERE wallet_id = ? AND user_id = ?', [wallet_id, userID], (err, results) => {
        if (err) {
            console.error('Error fetching transactions by wallet ID:', err)
            return res.status(500).json({ error: 'Internal server error' })
        }

        if (results.length === 0) {
            return res.status(404).json({ error: 'No transactions found for this wallet' })
        }

        return res.status(200).json(results)
    })
})

// GET TRANSACTIONS BY DATE
router.get('/date/:date', tokenCheck, (req, res) => {
    const { date } = req.params;
    const userID = req.body.user_id;

    db.query('SELECT * FROM transactions WHERE date = ? AND user_id = ?', [date, userID], (err, results) => {
        if (err) {
            console.error('Error fetching transactions by date:', err)
            return res.status(500).json({ error: 'Internal server error' })
        }

        if (results.length === 0) {
            return res.status(404).json({ error: 'No transactions found for this date' })
        }

        return res.status(200).json(results)
    })
})

// GET TRANSACTIONS BY CATEGORY
router.get('/category/:category', tokenCheck, (req, res) => {
    const { category } = req.params;
    const userID = req.body.user_id;

    db.query('SELECT * FROM transactions WHERE category = ? AND user_id = ?', [category, userID], (err, results) => {
        if (err) {
            console.error('Error fetching transactions by category:', err)
            return res.status(500).json({ error: 'Internal server error' })
        }

        if (results.length === 0) {
            return res.status(404).json({ error: 'No transactions found for this category' })
        }

        return res.status(200).json(results)
    })
})

// GET TRANSACTIONS BY TYPE
router.get('/type/:type', tokenCheck, (req, res) => {
    const { type } = req.params;
    const userID = req.body.user_id;

    db.query('SELECT * FROM transactions WHERE type = ? AND user_id = ?', [type, userID], (err, results) => {
        if (err) {
            console.error('Error fetching transactions by type:', err)
            return res.status(500).json({ error: 'Internal server error' })
        }

        if (results.length === 0) {
            return res.status(404).json({ error: 'No transactions found for this type' })
        }

        return res.status(200).json(results)
    })
})

// POST NEW TRANSACTION
router.post('/', tokenCheck, (req, res) => {
    const { wallet_id, amount, description, date, category, type } = req.body;
    const userID = req.body.user_id;

    db.query('INSERT INTO transactions (wallet_id, amount, description, date, category, type, user_id) VALUES (?, ?, ?, ?, ?, ?, ?)', [wallet_id, amount, description, date, category, type, userID], (err, results) => {
        if (err) {
            console.error('Error creating new transaction:', err)
            return res.status(500).json({ error: 'Internal server error' })
        }

        if (results.affectedRows === 0) {
            return res.status(400).json({ error: 'Failed to create transaction' })
        }

        return res.status(201).json({ message: 'Transaction created successfully', data: results })
    })
})

// PUT TRANSACTION BY ID
router.put('/:id', tokenCheck, (req, res) => {
    const { id } = req.params;
    const { wallet_id, amount, description, date, category, type } = req.body;
    const userID = req.body.user_id;

    db.query('UPDATE transactions SET wallet_id = ?, amount = ?, description = ?, date = ?, category = ?, type = ? WHERE id = ? AND user_id = ?', [wallet_id, amount, description, date, category, type, id, userID], (err, results) => {
        if (err) {
            console.error('Error updating transaction by ID:', err)
            return res.status(500).json({ error: 'Internal server error' })
        }

        if (results.affectedRows === 0) {
            return res.status(404).json({ error: 'No transaction found for this ID' })
        }

        return res.status(200).json({ message: 'Transaction updated successfully', data: results })
    })
})

// DELETE TRANSACTION BY ID
router.delete('/:id', tokenCheck, (req, res) => {
    const { id } = req.params;
    const userID = req.body.user_id;

    db.query('DELETE FROM transactions WHERE id = ? AND user_id = ?', [id, userID], (err, results) => {
        if (err) {
            console.error('Error deleting transaction by ID:', err)
            return res.status(500).json({ error: 'Internal server error' })
        }

        if (results.affectedRows === 0) {
            return res.status(404).json({ error: 'No transaction found for this ID' })
        }

        return res.status(200).json({ message: 'Transaction deleted successfully', data: results })
    })
})

// DONE

module.exports = router