const express = require('express')
const router = express.Router()
var db = require('../utils/db')
const { tokenCheck } = require('../utils/jwt')

// NEW WALLET
router.post('/new', tokenCheck, (req, res) => {
    const { wallet_name, wallet_description, wallet_balance } = req.body;
    const userID = req.body.userID;

    if(!wallet_name || !wallet_balance) {
        return res.status(400).json({ error: 'Missing required fields' })
    }

    if(wallet_balance < 0) {
        return res.status(400).json({ error: 'Balance cannot be negative' })
    }

    if(!wallet_name || !wallet_description || !wallet_balance) {
        return res.status(400).json({ error: 'Missing required fields' })
    }

    db.query('INSERT INTO wallets (user_id, name, description, balance) VALUES (?, ?, ?, ?)', [userID, wallet_name, wallet_description, wallet_balance], (err, results) => {
        if (err) {
            console.error('Error creating wallet:', err)
            return res.status(500).json({ error: 'Internal server error' })
        }

        return res.status(201).json({ message: 'Wallet created successfully' })
    })
})

// GET WALLET 
router.get('/', tokenCheck, (req, res) => {
    const userID = req.body.userID;
    db.query('SELECT * FROM wallets WHERE user_id = ?', [userID], (err, results) => {
        if (err) {
            console.error('Error fetching wallets:', err)
            return res.status(500).json({ error: 'Internal server error' })
        }

        if (results.length === 0) {
            return res.status(404).json({ error: 'No wallets found' })
        }

        return res.status(200).json(results)
    })
})

// GET WALLET BY BALANCE
router.get('/balance/:balance', tokenCheck, (req, res) => {
    const { balance } = req.params;
    const userID = req.body.userID;

    db.query('SELECT * FROM wallets WHERE balance = ? AND user_id = ?', [balance, userID], (err, results) => {
        if (err) {
            console.error('Error fetching wallet by balance:', err)
            return res.status(500).json({ error: 'Internal server error' })
        }

        if (results.length === 0) {
            return res.status(404).json({ error: 'Wallet not found' })
        }

        return res.status(200).json(results)
    })
})

// GET WALLET BY ID
router.get('/:id', tokenCheck, (req, res) => {
    const { id } = req.params;
    const userID = req.body.userID;

    db.query('SELECT * FROM wallets WHERE id = ? AND user_id = ?', [id, userID], (err, results) => {
        if (err) {
            console.error('Error fetching wallet by ID:', err)
            return res.status(500).json({ error: 'Internal server error' })
        }

        if (results.length === 0) {
            return res.status(404).json({ error: 'Wallet not found' })
        }

        return res.status(200).json(results[0])
    })
})

// UPDATE WALLET
router.patch('/:id', tokenCheck, (req, res) => {
    const { id } = req.params;
    const { wallet_name, wallet_description, wallet_balance } = req.body;
    const userID = req.body.userID;

    db.query('UPDATE wallets SET name = ?, description = ?, balance = ? WHERE id = ? AND user_id = ?', [wallet_name, wallet_description, wallet_balance, id, userID], (err, results) => {
        if (err) {
            console.error('Error updating wallet:', err)
            return res.status(500).json({ error: 'Internal server error' })
        }

        if (results.affectedRows === 0) {
            return res.status(404).json({ error: 'Wallet not found' })
        }

        return res.status(200).json({ message: 'Wallet updated successfully' })
    })
})

// DELETE WALLET
router.delete('/:id', tokenCheck, (req, res) => {
    const { id } = req.params;
    const userID = req.body.userID;

    db.query('DELETE FROM wallets WHERE id = ? AND user_id = ?', [id, userID], (err, results) => {
        if (err) {
            console.error('Error deleting wallet:', err)
            return res.status(500).json({ error: 'Internal server error' })
        }

        if (results.affectedRows === 0) {
            return res.status(404).json({ error: 'Wallet not found' })
        }

        return res.status(200).json({ message: 'Wallet deleted successfully' })
    })
})

// DONE

module.exports = router