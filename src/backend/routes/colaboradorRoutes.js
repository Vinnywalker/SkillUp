const express = require('express');
const colaboradorController = require('../controllers/colaboradorController');
const authMiddleware = require('../middlewares/authMiddleware');

const router = express.Router();

router.use(authMiddleware);

router.get('/', colaboradorController.listar);
router.post('/', colaboradorController.criar);
router.put('/:id', colaboradorController.atualizar);
router.delete('/:id', colaboradorController.excluir);

module.exports = router;
