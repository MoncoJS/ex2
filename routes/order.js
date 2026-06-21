var express = require("express");
var router = express.Router();
var orderModel = require("../models/order.model");
var productModel = require("../models/product.model");
const { isAuth, isAdmin } = require("../middleware/auth");

// CREATE order
router.post("/", isAuth, async function(req, res, next) {
    try {
        let { items } = req.body;
        // items should be an array: [{ productId, amount }]
        let grandTotal = 0;
        let processedItems = [];

        // 1. Verify stock and calculate total
        for (let item of items) {
            let product = await productModel.findById(item.productId);
            if (!product) {
                return res.status(404).send({ success: false, message: `Product ${item.productId} not found` });
            }
            if (product.amount < item.amount) {
                return res.status(400).send({ success: false, message: `Product ${product.nameProduct} is out of stock or insufficient` });
            }

            let price = product.price * item.amount;
            grandTotal += price;
            
            processedItems.push({
                productId: item.productId,
                amount: item.amount,
                price: price
            });
        }

        // 2. Create the order
        let order = new orderModel({
            userId: req.user.id,
            items: processedItems,
            grandTotal: grandTotal
        });
        await order.save();

        // 3. Deduct stock
        for (let item of items) {
            await productModel.findByIdAndUpdate(item.productId, {
                $inc: { amount: -item.amount }
            });
        }
        
        res.send({ 
            success: true, 
            message: "Create order success", 
            data: order 
        });
    } catch (error) {
        res.status(500).send(error);
    }
});

// GET all orders
router.get("/", isAuth , async function(req, res, next) {
    try {
        let query = {};
        // If user is not admin, they can only see their own orders
        if (req.user.role !== "admin") {
            query.userId = req.user.id;
        }

        let orders = await orderModel.find(query)
            .populate("userId", "username firstName lastName")
            .populate("items.productId", "nameProduct price image");
            
        res.send({ 
            success: true, 
            message: "Get orders success", 
            data: orders 
        });
    } catch (error) {
        res.status(500).send(error);
    }
});

// GET order by ID
router.get("/:id", isAuth, async function(req, res, next) {
    try {
        let { id } = req.params;
        let order = await orderModel.findById(id)
            .populate("userId", "username firstName lastName")
            .populate("items.productId", "nameProduct price image");
            
        if (!order) {
            return res.status(404).send({ success: false, message: "Order not found" });
        }

        // Check if user is allowed to view this order
        if (req.user.role !== "admin" && order.userId._id.toString() !== req.user.id) {
            return res.status(403).send({ success: false, message: "Forbidden" });
        }

        res.send({ 
            success: true, 
            message: "Get order success", 
            data: order 
        });
    } catch (error) {
        res.status(500).send(error);
    }
});

// UPDATE order status (Admin only)
router.put("/:id", isAuth , async function(req, res, next) {
    try {
        let { id } = req.params;
        let { status } = req.body;
        let order = await orderModel.findByIdAndUpdate(id, { status }, { new: true });
        res.send({ 
            success: true, 
            message: "Update order status success", 
            data: order 
        });
    } catch (error) {
        res.status(500).send(error);
    }
});

// DELETE order (Admin only)
router.delete("/:id", isAuth, async function(req, res, next) {
    try {
        let { id } = req.params;
        let order = await orderModel.findByIdAndDelete(id);
        res.send({ 
            success: true, 
            message: "Delete order success", 
            data: order 
        });
    } catch (error) {
        res.status(500).send(error);
    }
});

module.exports = router;
