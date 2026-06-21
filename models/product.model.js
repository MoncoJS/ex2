const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
    nameProduct : String,
    description: String,
    price : Number,
    amount : Number,
    image : String,
})


module.exports = mongoose.model('products', productSchema)
