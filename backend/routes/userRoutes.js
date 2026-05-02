const express = require('express');
const { Op } = require('sequelize');
const { authenticateToken } = require('../middleware/auth');
const { User } = require('../models');

const router = express.Router();

router.use(authenticateToken);

router.get('/', async (req, res, next) => {
  try {
    const users = await User.findAll({
      where: req.query.search
        ? {
            [Op.or]: [
              { name: { [Op.iLike]: `%${req.query.search}%` } },
              { email: { [Op.iLike]: `%${req.query.search}%` } }
            ]
          }
        : {},
      attributes: ['id', 'name', 'email', 'role'],
      order: [['name', 'ASC']],
      limit: 50
    });

    return res.json({ users });
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
