const express = require('express');
const logController = require('../controllers/logController');
const authMiddleware = require('../middlewares/authMiddleware');

const router = express.Router();

router.use(authMiddleware);

router.get('/', logController.listar);

module.exports = router;
