const express = require("express");
const mongoose = require("mongoose");
const router = express.Router();

const Cart = require("../models/Cart");
const Product = require("../models/Product");

// Add item to cart
router.post("/", async (req, res) => {
    try {
        const { userName, productId, quantity } = req.body;

        if (!userName || !productId || quantity === undefined) {
            return res.status(400).json({ message: "All fields are required" });
        }

        if (!mongoose.Types.ObjectId.isValid(productId)) {
            return res.status(400).json({ message: "Invalid Product ID" });
        }

        if (!Number.isInteger(quantity) || quantity <= 0) {
            return res.status(400).json({ message: "Quantity must be positive" });
        }

        const product = await Product.findById(productId);

        if (!product) {
            return res.status(404).json({ message: "Product not found" });
        }

        if (product.stock === 0) {
            return res.status(400).json({ message: "Product is out of stock" });
        }

        if (quantity > product.stock) {
            return res.status(400).json({ message: "Requested quantity exceeds stock" });
        }

        const cartItem = await Cart.create({ userName, productId, quantity });

        res.status(201).json({
            message: "Item added to cart",
            cartItem
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Get user's cart
router.get("/:userName", async (req, res) => {
    try {
        const cart = await Cart.find({
            userName: req.params.userName
        }).populate("productId");

        res.status(200).json(cart);

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Update cart quantity
router.put("/:id", async (req, res) => {
    try {
        const { quantity } = req.body;

        if (!Number.isInteger(quantity) || quantity <= 0) {
            return res.status(400).json({ message: "Quantity must be positive" });
        }

        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({ message: "Invalid Cart ID" });
        }

        const cartItem = await Cart.findById(req.params.id);

        if (!cartItem) {
            return res.status(404).json({ message: "Cart item not found" });
        }

        const product = await Product.findById(cartItem.productId);

        if (!product) {
            return res.status(404).json({ message: "Product not found" });
        }

        if (product.stock === 0 || quantity > product.stock) {
            return res.status(400).json({ message: "Requested quantity is unavailable" });
        }

        cartItem.quantity = quantity;
        await cartItem.save();

        res.status(200).json({
            message: "Cart quantity updated",
            cartItem
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Delete cart item
router.delete("/:id", async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({ message: "Invalid Cart ID" });
        }

        const cartItem = await Cart.findByIdAndDelete(req.params.id);

        if (!cartItem) {
            return res.status(404).json({ message: "Cart item not found" });
        }

        res.status(200).json({ message: "Item removed from cart" });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;