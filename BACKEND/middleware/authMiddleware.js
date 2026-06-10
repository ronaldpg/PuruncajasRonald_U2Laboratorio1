const jwt = require('jsonwebtoken');

//Middleware que protege las rutas usando JWT
function authMiddleware(req, res, next) {
    //Extraer el token del header Authorization
    const token = req.headers.authorization?.split(" ")[1]; // el ? es el simbolo que permite el nulo
    if(!token) return res.status(401).json({msg: 'No autorizado'})
    
    try {
        //Verificar y decodificar el token
        const decode = jwt.verify(token, process.env.JWT_SECRET);
        req.userId = decode.id;
        next();
    } catch {
        return res.status(403).json({msg: 'Token invalido'})
    }
}

module.exports = authMiddleware;