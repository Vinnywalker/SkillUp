const colaboradorService = require('../services/colaboradorService');

async function listar(req, res, next) {
  try {
    const colaboradores = await colaboradorService.listarColaboradores();
    res.json(colaboradores);
  } catch (error) {
    next(error);
  }
}

async function criar(req, res, next) {
  try {
    const colaborador = await colaboradorService.criarColaborador(req.body);
    res.status(201).json(colaborador);
  } catch (error) {
    next(error);
  }
}

async function atualizar(req, res, next) {
  try {
    const colaborador = await colaboradorService.atualizarColaborador(Number(req.params.id), req.body);
    res.json(colaborador);
  } catch (error) {
    next(error);
  }
}

async function excluir(req, res, next) {
  try {
    await colaboradorService.excluirColaborador(Number(req.params.id));
    res.status(204).send();
  } catch (error) {
    next(error);
  }
}

module.exports = {
  listar,
  criar,
  atualizar,
  excluir,
};
