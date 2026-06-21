var express = require("express");
var router = express.Router();
var userModel = require("../models/users.model");
const { isAdmin } = require("../middleware/auth");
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
const bcrypt = require('bcrypt');

/* GET users listing. */
router.get("/", isAdmin, async function (req, res, next) {
  try {
    let user = await userModel.find();
    res.send({
      success: true,
      message: "Get users success",
      error: [],
      data: user,
    });
  } catch (error) {
    res.status(500).send(error);
  }
});

// Get by ID
router.get("/:id", isAdmin, async function (req, res, next) {
  try {
    let { id } = req.params;
    let user = await userModel.findById(id);
    res.send({
      success: true,
      message: "Get user success",
      error: [],
      data: user,
    });
  } catch (error) {
    res.status(500).send(error);
  }
});

/* POST users */
router.post("/", isAdmin, upload.single("image"), async function (req, res, next) {
  try {
    let { username, password, firstName, lastName, gender, age, role } = req.body;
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
      message: "Create user success",
      error: [],
      data: user,
    });
  } catch (error) {
    res.status(500).send(error);
  }
});

// PUT users
router.put("/:id", isAdmin, upload.single("image"), async function (req, res, next) {
  try {
    let { id } = req.params;
    let { username, password, firstName, lastName, gender, age, role } = req.body;
    
    let updateData = { username, firstName, lastName, gender, age, role };
    if (password) {
      updateData.password = await bcrypt.hash(password, 10);
    }
    if (req.file) {
      updateData.image = req.file.filename;
    }

    let user = await userModel.findByIdAndUpdate(id, updateData, { new: true });
    res.send({
      success: true,
      message: "Update user success",
      error: [],
      data: user,
    });
  } catch (error) {
    res.status(500).send(error);
  }
});

// DELETE users
router.delete("/:id", isAdmin, async function (req, res, next) {
  try {
    let { id } = req.params;

    let user = await userModel.findByIdAndDelete(id);

    res.send({
      success: true,
      message: "Delete user success",
      error: [],
      data: user,
    });
  } catch (error) {
    res.status(500).send(error);
  }
});

module.exports = router;
