const API_URL = process.env.REACT_APP_API_URL || "http://localhost:3001"

function getToken() {
  return localStorage.getItem("token")
}

async function request(path, options = {}) {
  const token = getToken()

  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers
    }
  })

  const contentType = response.headers.get("content-type")
  const data = contentType?.includes("application/json")
    ? await response.json()
    : null

  if (!response.ok) {
    throw new Error(data?.message || "Erro ao comunicar com o servidor")
  }

  return data
}

export async function login(usuario, senha) {
  return request("/auth/login", {
    method: "POST",
    body: JSON.stringify({ usuario, senha })
  })
}

function normalizarCargo(cargo) {
  if (!cargo) return null

  return {
    id: cargo.id,
    nome: cargo.nome,
    status: cargo.status,
    requisitos: {
      escolaridade: cargo.escolaridade || cargo.requisitos?.escolaridade || "",
      hardskills: cargo.hardskills || cargo.requisitos?.hardskills || [],
      softskills: cargo.softskills || cargo.requisitos?.softskills || []
    }
  }
}

function montarPayloadCargo(cargo) {
  return {
    nome: cargo.nome,
    escolaridade: cargo.escolaridade || cargo.requisitos?.escolaridade || "",
    hardskills: cargo.hardskills || cargo.requisitos?.hardskills || [],
    softskills: cargo.softskills || cargo.requisitos?.softskills || []
  }
}

function normalizarColaborador(colaborador) {
  return {
    id: colaborador.id,
    nome: colaborador.nome,
    empresaId: colaborador.empresaId,
    cargo: normalizarCargo(colaborador.cargo),
    hardskills: colaborador.hardskills || [],
    softskills: colaborador.softskills || []
  }
}

function montarPayloadColaborador(colaborador) {
  return {
    nome: colaborador.nome,
    empresaId: colaborador.empresaId,
    cargoId: colaborador.cargoId ? Number(colaborador.cargoId) : null,
    hardskills: colaborador.hardskills || [],
    softskills: colaborador.softskills || []
  }
}

function normalizarLog(log) {
  return {
    id: log.id,
    acao: log.acao,
    detalhes: log.detalhes,
    tipo: log.tipo,
    data: log.createdAt || log.data
  }
}

export async function listarDadosIniciais() {
  const [cargos, colaboradores, logs] = await Promise.all([
    api.get("/cargos"),
    api.get("/colaboradores"),
    api.get("/logs")
  ])

  const cargosNormalizados = cargos.map(normalizarCargo)

  return {
    cargosDisponiveis: cargosNormalizados.filter(cargo => cargo.status === "disponivel"),
    cargosOcupados: cargosNormalizados.filter(cargo => cargo.status === "ocupado"),
    colaboradores: colaboradores.map(normalizarColaborador),
    logs: logs.map(normalizarLog)
  }
}

export async function criarCargo(cargo) {
  const novoCargo = await api.post("/cargos", montarPayloadCargo(cargo))
  return normalizarCargo(novoCargo)
}

export async function atualizarCargo(id, cargo) {
  const cargoAtualizado = await api.put(`/cargos/${id}`, montarPayloadCargo(cargo))
  return normalizarCargo(cargoAtualizado)
}

export async function excluirCargo(id) {
  return api.delete(`/cargos/${id}`)
}

export async function desatribuirCargo(id) {
  const colaborador = await api.patch(`/cargos/${id}/desatribuir`, {})
  return normalizarColaborador(colaborador)
}

export async function criarColaborador(colaborador) {
  const novoColaborador = await api.post("/colaboradores", montarPayloadColaborador(colaborador))
  return normalizarColaborador(novoColaborador)
}

export async function atualizarColaborador(id, colaborador) {
  const colaboradorAtualizado = await api.put(`/colaboradores/${id}`, montarPayloadColaborador(colaborador))
  return normalizarColaborador(colaboradorAtualizado)
}

export async function excluirColaborador(id) {
  return api.delete(`/colaboradores/${id}`)
}

export function salvarSessao({ token, usuario }) {
  localStorage.setItem("token", token)
  localStorage.setItem("usuario", JSON.stringify(usuario))
}

export function limparSessao() {
  localStorage.removeItem("token")
  localStorage.removeItem("usuario")
  localStorage.removeItem("isLogged")
}

export function estaAutenticado() {
  return Boolean(getToken())
}

export const api = {
  get: (path) => request(path),
  post: (path, body) => request(path, {
    method: "POST",
    body: JSON.stringify(body)
  }),
  put: (path, body) => request(path, {
    method: "PUT",
    body: JSON.stringify(body)
  }),
  patch: (path, body) => request(path, {
    method: "PATCH",
    body: JSON.stringify(body)
  }),
  delete: (path) => request(path, {
    method: "DELETE"
  })
}
