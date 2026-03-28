const Order = require('../models/Order');
const Book = require('../models/Book');

// @desc    Create new order
// @route   POST /api/orders
// @access  Private
const addOrderItems = async (req, res) => {
    try {
        const {
            orderItems,
            shippingAddress,
            paymentMethod,
            itemsPrice,
            shippingPrice,
            totalPrice,
        } = req.body;

        if (!orderItems || orderItems.length === 0) {
            return res.status(400).json({ message: 'No order items' });
        }

        const normalizedItems = orderItems.map((item) => ({
            name: item.name || item.title,
            qty: Number(item.qty) || 0,
            image: item.image || '',
            price: Number(item.price) || 0,
            product: item.product || item.book,
        }));

        if (normalizedItems.some((item) => !item.name || !item.product || item.qty <= 0 || item.price < 0)) {
            return res.status(400).json({ message: 'Invalid order item payload' });
        }

        const productIds = normalizedItems.map((item) => item.product);
        const books = await Book.find({ _id: { $in: productIds } }).select('_id title stock');
        const booksById = new Map(books.map((book) => [String(book._id), book]));

        for (const item of normalizedItems) {
            const book = booksById.get(String(item.product));
            if (!book) {
                return res.status(404).json({ message: `Book not found for item: ${item.name}` });
            }
            if (book.stock < item.qty) {
                return res.status(400).json({ message: `Insufficient stock for ${book.title}. Available: ${book.stock}` });
            }
        }

        const stockUpdates = normalizedItems.map((item) => ({
            updateOne: {
                filter: { _id: item.product, stock: { $gte: item.qty } },
                update: { $inc: { stock: -item.qty, purchaseCount: item.qty } },
            },
        }));

        const stockWriteResult = await Book.bulkWrite(stockUpdates);
        if (stockWriteResult.modifiedCount !== normalizedItems.length) {
            return res.status(409).json({ message: 'Stock changed while placing order. Please retry.' });
        }

        const order = new Order({
            orderItems: normalizedItems,
            user: req.user._id,
            shippingAddress: shippingAddress || { address: 'N/A', city: 'N/A', postalCode: '0000', country: 'N/A' },
            paymentMethod: paymentMethod || 'Card',
            itemsPrice: Number(itemsPrice) || normalizedItems.reduce((sum, item) => sum + item.price * item.qty, 0),
            shippingPrice: shippingPrice || 0,
            totalPrice: Number(totalPrice) || (Number(itemsPrice) || normalizedItems.reduce((sum, item) => sum + item.price * item.qty, 0)),
            isPaid: true, // Auto-paid for demo purposes
            paidAt: Date.now(),
        });

        const createdOrder = await order.save();
        res.status(201).json(createdOrder);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get order by ID
// @route   GET /api/orders/:id
// @access  Private
const getOrderById = async (req, res) => {
    try {
        const order = await Order.findById(req.params.id).populate(
            'user',
            'name email'
        );

        if (order) {
            // Check if admin or owner
            if (req.user.role === 'admin' || order.user._id.toString() === req.user._id.toString()) {
                res.json(order);
            } else {
                res.status(403).json({ message: 'Not authorized to view this order' });
            }
        } else {
            res.status(404).json({ message: 'Order not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get logged in user orders
// @route   GET /api/orders/my
// @access  Private
const getMyOrders = async (req, res) => {
    try {
        const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
        res.json(orders);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get all orders
// @route   GET /api/orders
// @access  Private/Admin
const getOrders = async (req, res) => {
    try {
        const orders = await Order.find({}).populate('user', 'id name').sort({ createdAt: -1 });
        res.json(orders);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update order to delivered
// @route   PATCH /api/orders/:id/status
// @access  Private/Admin
const updateOrderStatus = async (req, res) => {
    try {
        const order = await Order.findById(req.params.id);

        if (order) {
            order.isDelivered = req.body.isDelivered !== undefined ? req.body.isDelivered : order.isDelivered;
            if (req.body.isDelivered) {
                order.deliveredAt = Date.now();
            }

            const updatedOrder = await order.save();
            res.json(updatedOrder);
        } else {
            res.status(404).json({ message: 'Order not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    addOrderItems,
    getOrderById,
    getMyOrders,
    getOrders,
    updateOrderStatus
};
