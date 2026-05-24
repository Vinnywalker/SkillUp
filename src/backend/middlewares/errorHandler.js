function errorHandler(error, req, res, next) {
  if (error.code === 'P2002') {
    return res.status(409).json({
      message: 'Ja existe um registro com estes dados.',
    });
  }

  const statusCode = error.statusCode || 500;

  if (statusCode >= 500) {
    console.error(error);
  }

  res.status(statusCode).json({
    message: error.message || 'Erro interno do servidor.',
  });
}

module.exports = errorHandler;
