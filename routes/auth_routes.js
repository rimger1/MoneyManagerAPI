const express = require('express')
const router = express.Router()
const SHA1 = require('sha1')
var db = require('../utils/db')
const { generateToken, tokenCheck } = require('../utils/jwt')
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
router.post('/login', (req,res) => {
    const { email, passwd } = req.body
    if(!email || !passwd){
        return res.status(400).json({error: 'Missing required fields'})
    }
    db.query('SELECT * FROM users WHERE email = ? AND passwd = ?', [email, SHA1(passwd)], (err, result) => {
        if(err) {
            return res.status(500).json({error: 'Database error'})
        }
        if(result.length == 0){
            return res.status(401).json({error: 'Invalid email or password'})
        }
        const token = generateToken({
            id: result[0].id,
            username: result[0].username,
            email: result[0].email,
            role: result[0].role
        })
        return res.status(200).json({message: 'Login successful', token})
    })
})

// GET PROFILE
router.get('/profile', tokenCheck, (req,res) => {
        const userId = req.body.userId
    db.query('SELECT id, username, email FROM users WHERE ID = ?', [userId], (err, result) => {
        if(err) {
            return res.status(500).json({error: err})
        }
        if(result.length == 0){
            return res.status(404).json({error: 'User not found'})
        }
        return res.status(200).json({user: result[0]})
    })
})

// UPDATE PROFILE
router.put('/profile', tokenCheck, (req,res) => {
    const userId = req.body.userId
    const { username, email } = req.body
    if(!username || !email){
        return res.status(400).json({error: 'Missing required fields'})
    }
    db.query('UPDATE users SET username = ?, email = ? WHERE ID = ?', [username, email, userId], (err, result) => {
        if(err) {
            return res.status(500).json({error: 'Database error'})
        }
        if(result.affectedRows == 0){
            return res.status(404).json({error: 'User not found'})
        }
        return res.status(200).json({message: 'Profile updated successfully'})
    })
})

// DONE

module.exports = router