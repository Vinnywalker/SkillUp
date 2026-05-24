const cargoService = require('../services/cargoService');

async function listar(req, res, next) {
  try {
    const cargos = await cargoService.listarCargos();
    res.json(cargos);
  } catch (error) {
    next(error);
  }
}

async function criar(req, res, next) {
  try {
    const cargo = await cargoService.criarCargo(req.body);
    res.status(201).json(cargo);
  } catch (error) {
    next(error);
  }
}

async function atualizar(req, res, next) {
  try {
    const cargo = await cargoService.atualizarCargo(Number(req.params.id), req.body);
    res.json(cargo);
  } catch (error) {
    next(error);
  }
}

async function excluir(req, res, next) {
  try {
    await cargoService.excluirCargo(Number(req.params.id));
    res.status(204).send();
  } catch (error) {
    next(error);
  }
}

async function desatribuir(req, res, next) {
  try {
    const colaborador = await cargoService.desatribuirCargo(Number(req.params.id));
    res.json(colaborador);
  } catch (error) {
    next(error);
  }
}

module.exports = {
  listar,
  criar,
  atualizar,
  excluir,
  desatribuir,
};
