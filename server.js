const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Load users data
const loadUsers = () => {
  try {
    const data = fs.readFileSync(path.join(__dirname, 'users.json'), 'utf8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Error loading users data:', error);
    return [];
  }
};

// Get all users with filtering
app.get('/api/users', (req, res) => {
  try {
    let users = loadUsers();
    const { name, email, department, age, city, page = 1, limit = 10 } = req.query;

    // Apply filters
    if (name) {
      users = users.filter(user => 
        user.name.toLowerCase().includes(name.toLowerCase())
      );
    }

    if (email) {
      users = users.filter(user => 
        user.email.toLowerCase().includes(email.toLowerCase())
      );
    }

    if (department && department !== 'all') {
      users = users.filter(user => user.department === department);
    }

    if (age && age !== 'all') {
      users = users.filter(user => user.age.toString() === age.toString());
    }

    if (city && city !== 'all') {
      users = users.filter(user => user.city === city);
    }

    // Pagination
    const startIndex = (parseInt(page) - 1) * parseInt(limit);
    const endIndex = startIndex + parseInt(limit);
    const paginatedUsers = users.slice(startIndex, endIndex);

    res.json({
      users: paginatedUsers,
      total: users.length,
      page: parseInt(page),
      limit: parseInt(limit),
      totalPages: Math.ceil(users.length / parseInt(limit))
    });

  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get filter options (dynamic values from data)
app.get('/api/filter-options', (req, res) => {
  try {
    const users = loadUsers();
    
    const departments = [...new Set(users.map(user => user.department))].sort();
    const ages = [...new Set(users.map(user => user.age))].sort((a, b) => a - b);
    const cities = [...new Set(users.map(user => user.city))].sort();

    res.json({
      departments,
      ages,
      cities
    });
  } catch (error) {
    console.error('Error fetching filter options:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});


app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
  console.log(`API endpoints:`);
  console.log(`- GET /api/users - Get filtered users`);
  console.log(`- GET /api/filter-options - Get filter dropdown options`);
});

module.exports = app;