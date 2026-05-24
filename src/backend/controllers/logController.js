const logService = require('../services/logService');

async function listar(req, res, next) {
  try {
    const logs = await logService.listarLogs(req.query);
    res.json(logs);
  } catch (error) {
    next(error);
  }
}

module.exports = {
  listar,
};
