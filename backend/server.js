const app = require('./app');
const { sequelize } = require('./models');

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await sequelize.authenticate();

    if (process.env.NODE_ENV !== 'production') {
      await sequelize.sync({ alter: true });
    }

    app.listen(PORT, () => {
      console.log(`API server running on port ${PORT}`);
    });
  } catch (error) {
    console.error('Unable to start API server:', error);
    process.exit(1);
  }
};

startServer();
