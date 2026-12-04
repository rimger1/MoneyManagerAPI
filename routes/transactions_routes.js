const express = require('express')
const router = express.Router()
const SHA1 = require('sha1')
var db = require('../utils/db')
const { generateToken } = require('../utils/jwt')

// GET TRANSACTIONS
router.get('/', (req, res) => {
    db.query('SELECT * FROM transactions', (err, results) => {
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
router.get('/:id', (req, res) => {
    const { id } = req.params
    db.query('SELECT * FROM transactions WHERE id = ?', [id], (err, results) => {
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
router.get('/wallet/:walletId', (req, res) => {
    const { walletId } = req.params
    db.query('SELECT * FROM transactions WHERE wallet_id = ?', [walletId], (err, results) => {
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

// POST NEW TRANSACTION
router.post('/', (req, res) => {
    const { wallet_id, amount, description, date, category, type } = req.body
    db.query('INSERT INTO transactions (wallet_id, amount, description, date, category, type) VALUES (?, ?, ?, ?, ?, ?)', [wallet_id, amount, description, date, category, type], (err, results) => {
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
router.put('/:id', (req, res) => {
    const { id } = req.params
    const { wallet_id, amount, description, date, category, type } = req.body
    db.query('UPDATE transactions SET wallet_id = ?, amount = ?, description = ?, date = ?, category = ?, type = ? WHERE id = ?', [wallet_id, amount, description, date, category, type, id], (err, results) => {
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
router.delete('/:id', (req, res) => {
    const { id } = req.params
    db.query('DELETE FROM transactions WHERE id = ?', [id], (err, results) => {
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


module.exports = router