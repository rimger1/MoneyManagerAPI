const express = require('express')
const router = express.Router()
const SHA1 = require('sha1')
var db = require('../utils/db')
const { generateToken } = require('../utils/jwt')



//POST create new frequent transaction
router.post('/', (req, res) => {
    const data  = req.body;
    const tableName = 'frequent_transactions';
    const columns = Object.keys(data).join(', ');
    const placeholders = "'"+Object.keys(data).join(', ')+"'";
    const values = Object.values(data);

    db.query(`INSERT INTO ${tableName} (${columns}) VALUES (${placeholders})`, values, (err, result) => {
        if (err) {
            console.error(err);
            return res.status(500).json({ error: 'Internal Server Error' });
        }
        res.status(201).json({ message: 'Frequent transaction created successfully', data: result });
    });
})

    

module.exports = router