const mongoose = require('mongoose');
const dns = require('dns');

// Use Google/Cloudflare DNS to ensure SRV records for MongoDB Atlas resolve correctly
// (some ISP DNS servers do not support SRV record lookups)
dns.setDefaultResultOrder('ipv4first');
dns.setServers(['8.8.8.8', '8.8.4.4', '1.1.1.1']);

const connectDB = async () => {
    try {
        const conn = await mongoose.connect(process.env.MONGO_URI);
        console.log(`MongoDB Connected: ${conn.connection.host}`);
        return conn;
    } catch (error) {
        console.error(`[CRITICAL DB ERROR]: ${error.message}`);
        // Throw error so server.js can handle it (e.g., exit process)
        throw error;
    }
};

module.exports = connectDB;
