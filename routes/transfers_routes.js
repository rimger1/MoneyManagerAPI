const express = require('express')
const router = express.Router()
var db = require('../utils/db')
const { tokenCheck } = require('../utils/jwt')

// get transfers
router.get('/', (req, res) => {
    const userId = req.body.userId
    db.query('SELECT * FROM transfers WHERE user_id=?', [userId], (err, results) => {
        if (err) {
            return res.status(500).json({ error: 'Internal server error' })
        }
        if (results.length === 0) {
            return res.status(404).json({ error: 'No transfers found' })
        }
        return res.status(200).json(results)
    })
})

// POST TRANSFER
router.post('/', tokenCheck, (req,res) => {
    const userId = req.body.userId
    const { sender_wallet_id, receiver_wallet_id, amount } = req.body
    if(!sender_wallet_id || !receiver_wallet_id || !amount){
        return res.status(400).json({error: 'Missing required fields'})
    }
    if(amount <= 0){
        return res.status(400).json({error: 'Amount must be greater than zero'})
    }
    if(sender_wallet_id === receiver_wallet_id){
        return res.status(400).json({error: 'Sender and receiver wallets cannot be the same'})
    }

    db.getConnection((err, conn) => {
        if(err) {
            return res.status(500).json({error: 'Database error'})
        }

        const rollback = (status, message) => {
            conn.rollback(() => {
                conn.release()
                return res.status(status).json({error: message})
            })
        }

        conn.beginTransaction((err) => {
            if(err) {
                conn.release()
                return res.status(500).json({error: 'Database error'})
            }
            
            conn.query('UPDATE wallets SET balance = balance - ? WHERE ID = ? AND user_id = ? AND balance >= ?', [amount, sender_wallet_id, userId, amount], (err, result) => {
                if(err) {
                    return rollback(500, 'Database error')
                }
                if(result.affectedRows == 0){
                    return rollback(400, 'Sender wallet not found or insufficient balance')
                }
                
                conn.query('UPDATE wallets SET balance = balance + ? WHERE ID = ? AND user_id = ?', [amount, receiver_wallet_id, userId], (err, result) => {
                    if(err) {
                        return rollback(500, 'Database error')
                    }
                    if(result.affectedRows == 0){
                        return rollback(404, 'Receiver wallet not found')
                    }

                    conn.query('INSERT INTO transfers (user_id, source_wallet_id, target_wallet_id, amount) VALUES (?, ?, ?, ?)', [userId, sender_wallet_id, receiver_wallet_id, amount], (err, result) => {
                        if(err) {
                            return rollback(500, 'Database error')
                        }

                        conn.commit((err) => {
                            if(err) {
                                return rollback(500, 'Database error')
                            }
                            conn.release()
                            return res.status(201).json({message: 'Transfer successful'})
                        })
                    })
                })
            })
        })
    })
})

// delte transfer by id
router.delete('/:id', tokenCheck, (req,res) => {
    const userId = req.body.userId
    const transferId = req.params.id
    if(!transferId){
        return res.status(400).json({error: 'Missing required fields'})
    }
    db.query('DELETE FROM transfers WHERE id = ? AND user_id = ?', [transferId, userId], (err, result) => {
        if(err) {
            return res.status(500).json({error: 'Database error'})
        }
        if(result.affectedRows == 0){
            return res.status(404).json({error: 'Transfer not found'})
        }
        return res.status(200).json({message: 'Transfer deleted successfully'})
    })
})

// DONE

module.exports = router