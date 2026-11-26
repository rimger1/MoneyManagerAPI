var jwt = require('jsonwebtoken');

console.log

function generateToken(payload){
    const signOption = {
        expiresIn: process.env.JWT_EXPIRES_IN
    }
    return jwt.sign(payload, process.env.JWT_SECRET, signOption)
}

function verifyToken(token){
    return jwt.verify(token, process.env.JWT_SECRET)
}

function tokenCheck(req,res,next){
    const authHeader = req.headers['authorization']
    const token = authHeader && authHeader.split(' ')[1]
    if(!token){
        return res.status(401).json({error: 'no token'})
    }

    try{
        const decoded = verifyToken(token)
        req.user = decoded
        next()
    }
    catch(err){
        return res.status(400).json({error: 'invalid or expired token'})
    }

}


function adminCheck(req,res,next){
    const authHeader = req.headers['authorization']
    const token = authHeader && authHeader.split(' ')[1]
    if(!token){
        return res.status(401).json({error: 'no token'})
    }

    try{
        const decoded = verifyToken(token)
        req.user = decoded
        if(req.user.role !== 'admin'){
            return res.status(403).json({error: 'unauthorized'})
        }
        next()
    }
    catch(err){
        return res.status(400).json({error: 'invalid or expired token'})
    }

}



module.exports = {
    generateToken,
    verifyToken,
    tokenCheck,
    adminCheck
}