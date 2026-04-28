require('dotenv').config();
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');
const mongoose = require('mongoose');
const http = require('http');
const { Server } = require('socket.io');
const fetch = require('node-fetch');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
    cors: { origin: "*" }
});

const PORT = process.env.PORT || 3000;
const MONGODB_URI = process.env.MONGODB_URI;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(express.static(__dirname));

// MongoDB Connection
if (MONGODB_URI) {
    mongoose.connect(MONGODB_URI)
        .then(() => console.log('✅ Connected to MongoDB Cloud'))
        .catch(err => console.error('❌ MongoDB Connection Error:', err));
} else {
    console.warn('⚠️ WARNING: MONGODB_URI not found in .env. Orders will not be saved permanently.');
}

// Order Schema
const orderSchema = new mongoose.Schema({
    id: { type: String, required: true, unique: true },
    customer: {
        name: String,
        phone: String,
        address: String
    },
    items: Array,
    total: Number,
    status: { type: String, default: 'pending' },
    createdAt: { type: Date, default: Date.now },
    date: String // Arabic formatted date from frontend
});

const Order = mongoose.model('Order', orderSchema);

// Telegram Helper
async function sendTelegramNotification(order) {
    const token = process.env.TELEGRAM_BOT_TOKEN;
    const chatId = process.env.TELEGRAM_CHAT_ID;

    if (!token || !chatId) return;

    const itemsText = order.items.map(i => `• ${i.name} (x${i.qty})`).join('\n');
    const message = `
🔔 *طلب جديد وصل!*
------------------------
👤 *العميل:* ${order.customer.name}
📞 *الموبايل:* ${order.customer.phone}
📍 *العنوان:* ${order.customer.address}
------------------------
🛒 *الطلبات:*
${itemsText}
------------------------
💰 *الإجمالي:* ${order.total} ج.م
🔢 *رقم التتبع:* \`${String(order.id).slice(-6)}\`
`;

    try {
        await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                chat_id: chatId,
                text: message,
                parse_mode: 'Markdown'
            })
        });
        console.log('✉️ Telegram notification sent');
    } catch (err) {
        console.error('❌ Failed to send Telegram notification:', err);
    }
}

// Routes

// 1. Get all orders
app.get('/api/orders', async (req, res) => {
    try {
        const orders = await Order.find().sort({ createdAt: -1 });
        res.json(orders);
    } catch (err) {
        res.status(500).json({ error: 'Failed to fetch orders' });
    }
});

// 2. Get specific order
app.get('/api/orders/:id', async (req, res) => {
    try {
        const order = await Order.findOne({ id: req.params.id });
        if (order) res.json(order);
        else res.status(404).json({ error: 'Order not found' });
    } catch (err) {
        res.status(500).json({ error: 'Failed to fetch order' });
    }
});

// 3. Submit a new order
app.post('/api/orders', async (req, res) => {
    try {
        const orderData = req.body;
        const newOrder = new Order(orderData);
        await newOrder.save();

        // Emit to admin dashboard via Socket.io
        io.emit('newOrder', newOrder);

        // Send Telegram ping
        sendTelegramNotification(newOrder);

        res.status(201).json({ message: 'Order received', id: newOrder.id });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to save order' });
    }
});

// 4. Update order status
app.patch('/api/orders/:id', async (req, res) => {
    try {
        const { status } = req.body;
        const order = await Order.findOneAndUpdate(
            { id: req.params.id },
            { status, updatedAt: new Date() },
            { new: true }
        );

        if (order) {
            // Notify all clients about status change
            io.emit('orderUpdate', order);
            res.json({ message: 'Status updated', order });
        } else {
            res.status(404).json({ error: 'Order not found' });
        }
    } catch (err) {
        res.status(500).json({ error: 'Failed to update status' });
    }
});

// 5. Get daily stats
app.get('/api/stats', async (req, res) => {
    try {
        const startOfDay = new Date();
        startOfDay.setHours(0, 0, 0, 0);

        const allOrders = await Order.find();
        const todayOrders = allOrders.filter(o => new Date(o.createdAt) >= startOfDay);

        const todayRevenue = todayOrders
            .filter(o => o.status === 'completed')
            .reduce((sum, o) => sum + (o.total || 0), 0);

        const allRevenue = allOrders
            .filter(o => o.status === 'completed')
            .reduce((sum, o) => sum + (o.total || 0), 0);

        res.json({
            todayRevenue,
            allRevenue,
            todayOrders: todayOrders.length,
            totalOrders: allOrders.length,
            pendingOrders: allOrders.filter(o => o.status === 'pending').length,
            preparingOrders: allOrders.filter(o => o.status === 'preparing').length,
            deliveringOrders: allOrders.filter(o => o.status === 'delivering').length,
            completedOrders: allOrders.filter(o => o.status === 'completed').length,
        });
    } catch (err) {
        res.status(500).json({ error: 'Failed to fetch stats' });
    }
});

// 6. Delete an order
app.delete('/api/orders/:id', async (req, res) => {
    try {
        await Order.findOneAndDelete({ id: req.params.id });
        res.json({ message: 'Order deleted successfully' });
    } catch (err) {
        res.status(500).json({ error: 'Failed to delete order' });
    }
});

// Socket.io Connection
io.on('connection', (socket) => {
    console.log('👤 A user connected (Admin or Track)');
    socket.on('disconnect', () => console.log('👤 User disconnected'));
});

server.listen(PORT, () => {
    console.log(`✅ Production Server running on port ${PORT}`);
});
