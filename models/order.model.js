const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
    userId : {
        type : mongoose.Schema.Types.ObjectId,
        ref : "users"
    },
    items: [{
        productId: {
            type : mongoose.Schema.Types.ObjectId,
            ref : "products"
        },
        amount: Number,
        price: Number
    }],
    grandTotal : Number,
    status : {
        type : String,
        enum : ["pending", "success"],
        default : "pending"
    }
    
}, {
    timestamps: true
})

module.exports = mongoose.model('orders', orderSchema)
