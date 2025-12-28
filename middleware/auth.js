const jwt = require('jsonwebtoken');

// 1. Auth Middleware: Checks if the user has a valid Token (ID Card)
exports.auth = (req, res, next) => {
    // Get token from header (Client sends it as "x-auth-token")
    const token = req.header('x-auth-token');

    // Check if no token
    if (!token) {
        return res.status(401).json({ message: 'No token, authorization denied' });
    }

    try {
        // Verify token
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        
        // Add the user from the payload to the request object
        // Now we can use `req.user` in any route!
        req.user = decoded.user;
        next(); // Move to the next step (the actual route)
    } catch (err) {
        res.status(401).json({ message: 'Token is not valid' });
    }
};

// 2. Role Middleware: Checks if the user has the correct permission
// Example usage: checkRole(['Admin', 'Manager'])
exports.checkRole = (roles) => {
    return (req, res, next) => {
        // We already have req.user from the 'auth' middleware above
        if (!roles.includes(req.user.role)) {
            return res.status(403).json({ message: 'Access denied: You do not have the correct role' });
        }
        next();
    };
};