const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema({
    userName: {
        type: String,
        required: true
    },

    products: [{
        productId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Product",
            required: true
        },
        productName: String,
        price: Number,
        quantity: Number
    }],

    totalAmount: {
        type: Number,
        required: true
    },

    orderStatus: {
        type: String,
        default: "Placed"
    },

    orderDate: {
        type: Date,
        default: Date.now
    }
});

const Order = mongoose.model("Order", orderSchema);

module.exports = Order;