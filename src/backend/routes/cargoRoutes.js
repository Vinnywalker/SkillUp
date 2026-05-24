const express = require('express');
const cargoController = require('../controllers/cargoController');
const authMiddleware = require('../middlewares/authMiddleware');

const router = express.Router();

router.use(authMiddleware);

router.get('/', cargoController.listar);
router.post('/', cargoController.criar);
router.put('/:id', cargoController.atualizar);
router.delete('/:id', cargoController.excluir);
router.patch('/:id/desatribuir', cargoController.desatribuir);

module.exports = router;
