const express = require('express')
const router = express.Router()
var db = require('../utils/db')
const { tokenCheck,adminCheck } = require('../utils/jwt')

function CategoryCheck(req, _res, next) {
    const type = req.body.type;
    if(type=='income'){
        req.categories ="income";
        next();
    }
    if(type=='expense'){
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
//GET category by name
router.get('/name/:name', tokenCheck, (req, res) => {
    const categoryName = req.params.name;

    db.query('SELECT * FROM categories WHERE name = ?', [categoryName], (err, result) => {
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

//POST create new category
router.post('/', tokenCheck, (req, res) => {
    const { name, type } = req.body;

    db.query('INSERT INTO categories (name, type) VALUES (?, ?)', [name, type], (err, result) => {
        if (err) {
            return res.status(500).json({ error: 'Error creating category', error: err });
        } else {
            return res.status(201).json({ message: 'Category created successfully', id: result.insertId });
        }
    });
});

//PUT update category by id
router.put('/:id', tokenCheck, (req, res) => {
    const categoryId = req.params.id;
    const { name, type } = req.body;

    db.query('UPDATE categories SET name = ?, type = ? WHERE id = ?', [name, type, categoryId], (err, result) => {
        if (err) {
            return res.status(500).json({ error: 'Error updating category', error: err });
        } else {
            if (result.affectedRows === 0) {
                return res.status(404).json({ error: 'Category not found' });
            } else {
                return res.status(200).json({ message: 'Category updated successfully' });
            }
        }
    });
});

//DELETE category by id
router.delete('/:id', tokenCheck, adminCheck, (req, res) => {
    const categoryId = req.params.id;

    db.query('DELETE FROM categories WHERE id = ?', [categoryId], (err, result) => {
        if (err) {
            return res.status(500).json({ error: 'Error deleting category', error: err });
        } else {
            if (result.affectedRows === 0) {
                return res.status(404).json({ error: 'Category not found' });
            } else {
                return res.status(200).json({ message: 'Category deleted successfully' });
            }
        }
    });
});

// DONE

module.exports = router