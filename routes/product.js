var express = require("express");
var router = express.Router();
const { isAdmin } = require("../middleware/auth");
var productModel = require("../models/product.model");
const multer = require("multer");

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "./public/images/products")
  },
  filename: function (req, file, cb) {
    cb(null, new Date().getTime() + "_" + file.originalname)
  }
})
const upload = multer({ storage: storage });

// CREATE product
router.post("/", isAdmin, upload.single("image"), async function (req, res, next) {
    try {
        let {nameProduct, description, price, amount} = req.body;
        let image = req.file?.filename;
        let product = new productModel({
            nameProduct: nameProduct,
            description: description,
            price: price,
            amount: amount,
            image: image
        })
        await product.save()
        res.send({
            success: true,
            message: "Create product success",
            error: [],
            data: product,
        })
    } catch (error) {
        res.status(500).send(error)
    }
})

// GET all products
router.get("/", async function (req, res, next) {
    try {
        let product = await productModel.find()
        res.send({
            success: true,
            message: "Get products success",
            error: [],
            data: product,
        })
    } catch (error) {
        res.status(500).send(error)
    }
})

// GET product by ID
router.get("/:id", async function (req, res, next) {
    try {
        let { id } = req.params
        let product = await productModel.findById(id)
        res.send({
            success: true,
            message: "Get product success",
            error: [],
            data: product,
        })
    } catch (error) {
        res.status(500).send(error)
    }
})

// UPDATE product
router.put("/:id", isAdmin, upload.single("image"), async function (req, res, next) {
    try {
        let { id } = req.params
        let { nameProduct, description, price, amount } = req.body
        
        let updateData = { nameProduct, description, price, amount };
        if (req.file) {
            updateData.image = req.file.filename;
        }

        let product = await productModel.findByIdAndUpdate(id, updateData, { new: true })
        res.send({
            success: true,
            message: "Update product success",
            error: [],
            data: product,
        })
    } catch (error) {
        res.status(500).send(error)
    }
})

// DELETE product
router.delete("/:id", isAdmin, async function (req, res, next) {
    try {
        let { id } = req.params
        let product = await productModel.findByIdAndDelete(id)
        res.send({
            success: true,
            message: "Delete product success",
            error: [],
            data: product,
        })
    } catch (error) {
        res.status(500).send(error)
    }
})

module.exports = router;