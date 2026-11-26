const express = require('express')
const router = express.Router()
const SHA1 = require('sha1')
var db = require('../utils/db')
const { tokenCheck,adminCheck } = require('../utils/jwt')

function CategoryCheck(req, res, next) {
    const type = req.body.type;
    if(type=='income'){
        req.categories ="income";
        next();
    }
    if(type=='expenses'){
        req.categories = "expense";
        next();
    }
}

//GET all categories

router.get('/', tokenCheck, CategoryCheck,  (req, res) => {
    const categories = req.categories;
    
    db.query(`SELECT * FROM categories WHERE type = ${categories}`,  (err, result) => {
        if (err) {
            return res.status(500).json({ error: 'Error retrieving categories', error: err });
        } else {
            return res.status(200).json(result);
        }
    })    
});

//GET category by id
router.get('/:id', tokenCheck, (req, res) => {
    const categoryId = req.params.id;

    db.query('SELECT * FROM categories WHERE id = ?', [categoryId], (err, result) => {
        if (err) {
            return res.status(500).json({ error: 'Error retrieving category', error: err });
        } else {
            if (result.length === 0) {
                return res.status(404).json({ error: 'Category not found' });
            } else {
                return res.status(200).json(result[0]);
            }
        }
    });
});

module.exports = router