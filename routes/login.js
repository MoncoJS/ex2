var express = require("express");
var router = express.Router();
var userModel = require("../models/users.model");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

router.post("/", async function (req, res, next) {
    try {
        let {username, password} = req.body;
        let user = await userModel.findOne({username: username});
        
        if (!user) {
            return res.status(404).send({ success: false, message: "User not found" });
        }
        
        let isValid = await bcrypt.compare(password, user.password);
        if (!isValid) {
            return res.status(401).send({ success: false, message: "Invalid password" });
        }

        let token = jwt.sign(
            { id: user._id, role: user.role }, 
            process.env.JWT_SECRET || "MY_SECRET", 
            { expiresIn: "1h" }
        );
        
        res.send({
            success: true,
            message: "Login success",
            token: token
        });
    } catch (error) {
        res.status(500).send(error);
    }
});

module.exports = router;