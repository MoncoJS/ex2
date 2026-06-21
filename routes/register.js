var express = require("express");
var router = express.Router();
var userModel = require("../models/users.model");
const bcrypt = require("bcrypt");
const multer = require("multer");

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "./public/images/users")
  },
  filename: function (req, file, cb) {
    cb(null, new Date().getTime() + "_" + file.originalname)
  }
})

const upload = multer({ storage: storage });

router.post("/", upload.single("image"), async function (req, res, next) {
    try {
        let { username, password, firstName, lastName, gender, age } = req.body;
        
        // Force role to user for public registration
        let role = "user";
        
        let hashPassword = await bcrypt.hash(password, 10);
        
        let user = new userModel({
            username,
            password: hashPassword,
            firstName,
            lastName,
            gender,
            age,
            role,
            image: req.file?.filename
        });
        
        await user.save();
        
        res.send({
            success: true,
            message: "Register success",
            data: user
        });
    } catch (error) {
        if (error.code === 11000) {
            return res.status(400).send({ success: false, message: "Username already exists" });
        }
        res.status(500).send(error);
    }
});

module.exports = router;
