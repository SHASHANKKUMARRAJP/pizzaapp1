const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

// Simple test routes
app.get('/api/test', (req, res) => {
  res.json({ message: 'Pizza App API is running!' });
});

app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    message: 'Server is running',
    timestamp: new Date().toISOString()
  });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Pizza App Server running on port ${PORT}`);
  console.log(`Test endpoints:`);
  console.log(`- GET http://localhost:${PORT}/api/test`);
  console.log(`- GET http://localhost:${PORT}/api/health`);
  console.log(`\nNote: Full MongoDB features require MongoDB to be installed and running.`);
  console.log(`To install MongoDB: https://www.mongodb.com/try/download/community`);
});
