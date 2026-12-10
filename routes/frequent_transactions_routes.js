const express = require('express')
const router = express.Router()
const db = require('../utils/db')
const { tokenCheck } = require('../utils/jwt')

router.use(tokenCheck)

const frequencies = ['daily', 'weekly', 'monthly', 'yearly']

function getNextOccurrence(startDate, frequency, endDate) {
    const nextDate = new Date(`${String(startDate).slice(0, 10)}T00:00:00`)
    const originalDay = nextDate.getDate()
    const originalMonth = nextDate.getMonth()
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    while (nextDate < today) {
        switch (frequency) {
            case 'daily':
                nextDate.setDate(nextDate.getDate() + 1)
                break
            case 'weekly':
                nextDate.setDate(nextDate.getDate() + 7)
                break
            case 'monthly':
                nextDate.setDate(1)
                nextDate.setMonth(nextDate.getMonth() + 1)
                nextDate.setDate(Math.min(
                    originalDay,
                    new Date(nextDate.getFullYear(), nextDate.getMonth() + 1, 0).getDate()
                ))
                break
            case 'yearly':
                nextDate.setDate(1)
                nextDate.setFullYear(nextDate.getFullYear() + 1)
                nextDate.setMonth(originalMonth)
                nextDate.setDate(Math.min(
                    originalDay,
                    new Date(nextDate.getFullYear(), nextDate.getMonth() + 1, 0).getDate()
                ))
                break
        }
    }

    const year = nextDate.getFullYear()
    const month = String(nextDate.getMonth() + 1).padStart(2, '0')
    const day = String(nextDate.getDate()).padStart(2, '0')
    const formattedDate = `${year}-${month}-${day}`

    return endDate && formattedDate > String(endDate).slice(0, 10)
        ? null
        : formattedDate
}

function checkReferences(userId, data, callback) {
    db.query(
        `SELECT w.ID FROM wallets w
         JOIN categories c ON c.ID = ?
         WHERE w.ID = ? AND w.user_id = ? AND c.user_id = ? AND c.type = ?`,
        [
            data.category_id,
            data.wallet_id,
            userId,
            userId,
            data.transaction_type
        ],
        (err, result) => {
            if (err) {
                console.error('Error checking frequent transaction references:', err)
                return callback(err)
            }
            return callback(null, result.length > 0)
        }
    )
}

// CREATE FREQUENT TRANSACTION
router.post('/', (req, res) => {
    const data = req.body || {}
    if (!data.wallet_id || !data.category_id ||
        !['income', 'expense'].includes(data.transaction_type) ||
        !Number.isFinite(Number(data.amount)) || Number(data.amount) <= 0 ||
        !frequencies.includes(data.frequency) || !data.start_date ||
        (data.end_date && data.end_date < data.start_date)) {
        return res.status(400).json({ error: 'Invalid transaction details' })
    }

    checkReferences(req.user.id, data, (err, valid) => {
        if (err) {
            return res.status(500).json({ error: 'Internal server error' })
        }
        if (!valid) {
            return res.status(400).json({ error: 'Invalid wallet or category' })
        }

        db.query(
            `INSERT INTO frequent_transactions
             (user_id, wallet_id, category_id, transaction_type, amount, note,
              frequency, start_date, end_date, next_occurrence)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                req.user.id,
                data.wallet_id,
                data.category_id,
                data.transaction_type,
                data.amount,
                data.note || null,
                data.frequency,
                data.start_date,
                data.end_date || null,
                getNextOccurrence(data.start_date, data.frequency, data.end_date)
            ],
            (insertErr, result) => {
                if (insertErr) {
                    console.error('Error creating frequent transaction:', insertErr)
                    return res.status(500).json({ error: 'Internal server error' })
                }
                return res.status(201).json({
                    message: 'Frequent transaction created successfully',
                    id: result.insertId
                })
            }
        )
    })
})

// GET ALL FREQUENT TRANSACTIONS
router.get('/', (req, res) => {
    db.query(
        `SELECT *, DATE_FORMAT(start_date, '%Y-%m-%d') AS start_date,
                DATE_FORMAT(end_date, '%Y-%m-%d') AS end_date
         FROM frequent_transactions WHERE user_id = ?`,
        [req.user.id],
        (err, result) => {
            if (err) {
                console.error('Error retrieving frequent transactions:', err)
                return res.status(500).json({ error: 'Internal server error' })
            }
            const data = result.map(transaction => ({
                ...transaction,
                next_due_date: getNextOccurrence(
                    transaction.start_date,
                    transaction.frequency,
                    transaction.end_date
                )
            }))
            return res.status(200).json({ data })
        }
    )
})

// GET FREQUENT TRANSACTION BY ID
router.get('/:id', (req, res) => {
    db.query(
        `SELECT *, DATE_FORMAT(start_date, '%Y-%m-%d') AS start_date,
                DATE_FORMAT(end_date, '%Y-%m-%d') AS end_date
         FROM frequent_transactions WHERE id = ? AND user_id = ?`,
        [req.params.id, req.user.id],
        (err, result) => {
            if (err) {
                console.error('Error retrieving frequent transaction:', err)
                return res.status(500).json({ error: 'Internal server error' })
            }
            if (result.length === 0) {
                return res.status(404).json({ error: 'Frequent transaction not found' })
            }

            const transaction = result[0]
            transaction.next_due_date = getNextOccurrence(
                transaction.start_date,
                transaction.frequency,
                transaction.end_date
            )
            return res.status(200).json(transaction)
        }
    )
})

// UPDATE FREQUENT TRANSACTION
router.put('/:id', (req, res) => {
    const data = req.body || {}
    if (!data.wallet_id || !data.category_id ||
        !['income', 'expense'].includes(data.transaction_type) ||
        !Number.isFinite(Number(data.amount)) || Number(data.amount) <= 0 ||
        !frequencies.includes(data.frequency) || !data.start_date ||
        (data.end_date && data.end_date < data.start_date)) {
        return res.status(400).json({ error: 'Invalid transaction details' })
    }

    checkReferences(req.user.id, data, (err, valid) => {
        if (err) {
            return res.status(500).json({ error: 'Internal server error' })
        }
        if (!valid) {
            return res.status(400).json({ error: 'Invalid wallet or category' })
        }

        db.query(
            `UPDATE frequent_transactions
             SET wallet_id = ?, category_id = ?, transaction_type = ?, amount = ?,
                 note = ?, frequency = ?, start_date = ?, end_date = ?, next_occurrence = ?
             WHERE id = ? AND user_id = ?`,
            [
                data.wallet_id,
                data.category_id,
                data.transaction_type,
                data.amount,
                data.note || null,
                data.frequency,
                data.start_date,
                data.end_date || null,
                getNextOccurrence(data.start_date, data.frequency, data.end_date),
                req.params.id,
                req.user.id
            ],
            (updateErr, result) => {
                if (updateErr) {
                    console.error('Error updating frequent transaction:', updateErr)
                    return res.status(500).json({ error: 'Internal server error' })
                }
                if (result.affectedRows === 0) {
                    return res.status(404).json({ error: 'Frequent transaction not found' })
                }
                return res.status(200).json({
                    message: 'Frequent transaction updated successfully'
                })
            }
        )
    })
})

// ACTIVATE OR PAUSE FREQUENT TRANSACTION
router.patch('/:id/status', (req, res) => {
    if (typeof req.body.is_active !== 'boolean') {
        return res.status(400).json({ error: 'is_active must be a boolean' })
    }

    db.query(
        `SELECT DATE_FORMAT(start_date, '%Y-%m-%d') AS start_date,
                DATE_FORMAT(end_date, '%Y-%m-%d') AS end_date, frequency
         FROM frequent_transactions WHERE id = ? AND user_id = ?`,
        [req.params.id, req.user.id],
        (err, result) => {
            if (err) {
                console.error('Error retrieving frequent transaction status:', err)
                return res.status(500).json({ error: 'Internal server error' })
            }
            if (result.length === 0) {
                return res.status(404).json({ error: 'Frequent transaction not found' })
            }

            const transaction = result[0]
            db.query(
                `UPDATE frequent_transactions
                 SET is_active = ?, next_occurrence = ?
                 WHERE id = ? AND user_id = ?`,
                [
                    req.body.is_active,
                    getNextOccurrence(
                        transaction.start_date,
                        transaction.frequency,
                        transaction.end_date
                    ),
                    req.params.id,
                    req.user.id
                ],
                updateErr => {
                    if (updateErr) {
                        console.error('Error updating frequent transaction status:', updateErr)
                        return res.status(500).json({ error: 'Internal server error' })
                    }
                    return res.status(200).json({
                        message: 'Frequent transaction status updated successfully'
                    })
                }
            )
        }
    )
})

// DELETE FREQUENT TRANSACTION
router.delete('/:id', (req, res) => {
    db.query(
        'DELETE FROM frequent_transactions WHERE id = ? AND user_id = ?',
        [req.params.id, req.user.id],
        (err, result) => {
            if (err) {
                console.error('Error deleting frequent transaction:', err)
                return res.status(500).json({ error: 'Internal server error' })
            }
            if (result.affectedRows === 0) {
                return res.status(404).json({ error: 'Frequent transaction not found' })
            }
            return res.status(200).json({
                message: 'Frequent transaction deleted successfully'
            })
        }
    )
})

// DONE

module.exports = router
