const express = require('express');
const contactsRoutes = require('./routes/contactsRoutes');
const errorHandler = require('./middleware/errorHandler');
const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use('/contacts', contactsRoutes);

// Middleware de tratamento de erro global
app.use(errorHandler);

app.get('/', (req, res) => {
  res.send({ message: 'Phonebook API is running' });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
