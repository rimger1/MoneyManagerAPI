require('dotenv').config()
const express = require('express')
const cors = require('cors')

const calendarroutes = require('./routes/calendar_routes')
const categoriesroutes = require('./routes/categories_routes')
const frequenttransactionsroutes = require('./routes/frequent_transactions_routes')
const statisticsroutes = require('./routes/statistics_routes')
const transactionsroutes = require('./routes/transactions_routes')
const transfersroutes = require('./routes/transfers_routes')
const walletroutes = require('./routes/wallet_routes')
const authroutes = require('./routes/auth_routes')


const app = express()

//middleware
app.use(cors())
app.use(express.json())
app.use(express.urlencoded({extended:true}))


app.use('/api/calendar', calendarroutes)
app.use('/api/categories', categoriesroutes)
app.use('/api/frequent_transactions', frequenttransactionsroutes)
app.use('/api/statistics', statisticsroutes)
app.use('/api/transactions', transactionsroutes)
app.use('/api/transfers', transfersroutes)
app.use('/api/wallets', walletroutes)
app.use('/api/auth', authroutes)


app.listen(process.env.APP_PORT, () =>{
    console.log(`server on http://localhost:${process.env.APP_PORT}`)
})