require('dotenv').config();
const app = require('./src/app');
const connectDB = require('./src/config/db');

const PORT = process.env.PORT || 5000;

// Connect to MongoDB then listen
connectDB().then(() => {
  const server = app.listen(PORT, () => {
    console.log(`[Express] Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
    console.log(`[Express] API Gateway ready at http://localhost:${PORT}/api/health`);
  });

  process.on('unhandledRejection', (err) => {
    console.error(`[UnhandledRejection Error]: ${err.message}`);
    // Keep server running in dev
  });
});
