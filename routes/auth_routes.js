const express = require('express')
const router = express.Router()
const SHA1 = require('sha1')
var db = require('../utils/db')
const { generateToken } = require('../utils/jwt')
const passwdRegexp = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/

// REGISTER A NEW USER
router.post('/register', (req,res) => {
    const { username, email, passwd, confirm} = req.body
    if(!username || !email || !passwd || !confirm){
        return res.status(400).json({error: 'Missing required fields'})
    }
/*
    if(!passwdRegexp.test(passwd)){
        return res.status(400).json({error: 'Password must be at least 8 characters long and contain at least one uppercase letter, one lowercase letter, one number and one special character'})
    }
*/
    if(passwd !== confirm){
        return res.status(400).json({error: 'Passwords do not match'})
    }
    db.query('SELECT * FROM users WHERE email = ?', [email], (err, result) => {
        if(err) {
            return res.status(500).json({error: 'Database error'})
        }
        if(result.length > 0){
            return res.status(409).json({error: 'Email already exists'})
        }
        db.query('INSERT INTO users (username, email, passwd) VALUES (?, ?, ?)', [username, email, SHA1(passwd)], (err, result) => {
            if(err) {
                return res.status(500).json({error: 'Database error'})
            }
            if(result.affectedRows > 0){
                return res.status(201).json({message: 'User registered successfully'})
            }
            return res.status(500).json({error: 'User registration failed'})
        })
    })
})


//LOGIN A USER
router.post('/login', (req,res) => {})


module.exports = router