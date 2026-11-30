import 'dotenv/config';
import app from './src/app.js';
import { connectDB } from './src/config/db.js';

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await connectDB();

  app.listen(PORT, () => {
    console.log(
      `Nepal Fashion KTM API server running in ${process.env.NODE_ENV || 'development'} mode on http://localhost:${PORT}`
    );
  });
};

startServer();
