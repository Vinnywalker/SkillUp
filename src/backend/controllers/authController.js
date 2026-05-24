const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const prisma = require('../services/prisma');
const { criarLog } = require('../services/logService');

async function login(req, res, next) {
  try {
    const usuarioInformado = req.body.usuario || req.body.username;
    const senhaInformada = req.body.senha || req.body.password;

    if (!usuarioInformado || !senhaInformada) {
      return res.status(400).json({ message: 'Usuario e senha sao obrigatorios.' });
    }

    const usuario = await prisma.usuario.findUnique({
      where: { usuario: usuarioInformado },
    });

    if (!usuario) {
      return res.status(401).json({ message: 'Credenciais invalidas.' });
    }

    const senhaCorreta = await bcrypt.compare(senhaInformada, usuario.senhaHash);

    if (!senhaCorreta) {
      return res.status(401).json({ message: 'Credenciais invalidas.' });
    }

    const token = jwt.sign(
      { id: usuario.id, usuario: usuario.usuario, role: usuario.role },
      process.env.JWT_SECRET || 'skillup-dev-secret',
      { expiresIn: '8h' }
    );

    await criarLog('Login', `${usuario.nome} entrou no sistema`, 'sucesso');

    res.json({
      token,
      usuario: {
        id: usuario.id,
        nome: usuario.nome,
        usuario: usuario.usuario,
        role: usuario.role,
      },
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  login,
};
