const painelService = require('../services/painelService');

async function obter(req, res, next) {
  try {
    const painel = await painelService.obterPainel();
    res.json(painel);
  } catch (error) {
    next(error);
  }
}

module.exports = {
  obter,
};
