const jwt = require("jsonwebtoken");

const isAuth = (req, res, next) => {
    try {
        let token = req.headers.authorization;
        if (!token) {
            return res.status(401).send({ success: false, message: "No token provided" });
        }
        
        if (token.startsWith("Bearer ")) {
            token = token.slice(7, token.length);
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET || "MY_SECRET");
        req.user = decoded; 
        next();
    } catch (error) {
        return res.status(401).send({ success: false, message: "Invalid or expired token" });
    }
};

const isAdmin = (req, res, next) => {
    isAuth(req, res, () => {
        if (req.user && req.user.role === "admin") {
            next();
        } else {
            res.status(403).send({ success: false, message: "Require Admin Role" });
        }
    });
};

module.exports = {
    isAuth,
    isAdmin
};
