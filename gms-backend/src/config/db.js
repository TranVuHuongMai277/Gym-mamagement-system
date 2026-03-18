const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(`mongodb+srv://phuchai5904:${process.env.MONGO_DB}@esdcfinal.jsujxjv.mongodb.net/?retryWrites=true&w=majority&appName=ESDCFINAL`, {
      // mongoose 6+ doesn't need these options anymore, but kept for compatibility
      useNewUrlParser: true,
      useUnifiedTopology: true
    });

    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`Error connecting to MongoDB: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;