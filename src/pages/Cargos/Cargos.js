import "./Cargos.css"
import { useState, useRef, useEffect } from "react"

function Cargos({
  cargosDisponiveis,
  setCargosDisponiveis,
  cargosOcupados,
  setCargosOcupados,
  colaboradores,
  setColaboradores,
  adicionarLog // 🔥 ADICIONADO
}) {

  const [busca, setBusca] = useState("")
  const [selecionado, setSelecionado] = useState(null)

  const [mostrarForm, setMostrarForm] = useState(false)
  const [modoEdicao, setModoEdicao] = useState(false)

  const [nome, setNome] = useState("")
  const [escolaridade, setEscolaridade] = useState("")

  const [hardskills, setHardskills] = useState([])
  const [softskills, setSoftskills] = useState([])

  const [buscaHard, setBuscaHard] = useState("")
  const [buscaSoft, setBuscaSoft] = useState("")

  const [abrirHard, setAbrirHard] = useState(false)
  const [abrirSoft, setAbrirSoft] = useState(false)

  const containerRef = useRef(null)

  const HARD_SKILLS_DB = [
    "React","Excel Avançado (com VBA)","Gestão de Processos (BPM)", "Node.js", 
    "Python", "Java", "SQL","Power BI", "Google Data Studio",
    "Docker", "AWS", "Git", "Linux", "TypeScript",
    "Análise de Métricas de Marketing","Departamento Pessoal",
    "ERP (SAP, TOTVS, Oracle)", "Sistemas WMS", "Gestão de Tráfego Pago",
    "C#", "Firebase", "MongoDB", "REST API"
  ]

  const SOFT_SKILLS_DB = [
    "Comunicação", "Trabalho em equipe", "Liderança",
    "Proatividade", "Organização", "Criatividade",
    "Resiliência", "Pensamento crítico"
  ]

  function calcularMatch(colaborador, cargo) {
    if (!colaborador || !cargo) return 0

    const hardCargo = cargo.requisitos?.hardskills || []
    const softCargo = cargo.requisitos?.softskills || []

    const hardColab = colaborador.hardskills || []
    const softColab = colaborador.softskills || []

    const hardMatch = hardCargo.filter(skill => hardColab.includes(skill)).length
    const softMatch = softCargo.filter(skill => softColab.includes(skill)).length

    const totalHard = hardCargo.length || 1
    const totalSoft = softCargo.length || 1

    const scoreHard = hardMatch / totalHard
    const scoreSoft = softMatch / totalSoft

    const scoreFinal = (scoreHard * 0.7) + (scoreSoft * 0.3)

    return Math.round(scoreFinal * 100)
  }

  useEffect(() => {
    function handleClickOutside(event) {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setSelecionado(null)
      }
    }

    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  function toggleSkill(skill, lista, setLista) {
    if (lista.includes(skill)) {
      setLista(lista.filter(s => s !== skill))
    } else {
      setLista([...lista, skill])
    }
  }

  function salvarCargo() {
    if (!nome.trim()) return

    const dados = {
      nome,
      requisitos: {
        escolaridade,
        hardskills,
        softskills
      }
    }

    if (modoEdicao) {

      const cargoAntigo =
        cargosDisponiveis.find(c => c.id === selecionado) ||
        cargosOcupados.find(c => c.id === selecionado)

      setCargosDisponiveis(prev =>
        prev.map(c => c.id === selecionado ? { ...c, ...dados } : c)
      )

      setCargosOcupados(prev =>
        prev.map(c => c.id === selecionado ? { ...c, ...dados } : c)
      )

      adicionarLog(
  `Cargo atualizado`,
  `${cargoAntigo?.nome} → ${nome}`,
  "info"
)

    } else {
      const existe =
        cargosDisponiveis.some(c => c.nome === nome) ||
        cargosOcupados.some(c => c.nome === nome)

      if (existe) {
        alert("Cargo já existe!")
        adicionarLog(`Tentativa de criar cargo duplicado: ${nome}`, "alerta")
        return
      }

      const novo = {
        id: Date.now(),
        ...dados
      }

      setCargosDisponiveis(prev => [...prev, novo])

      adicionarLog(
  "Novo cargo criado",
  nome,
  "sucesso"
)
    }

    limparFormulario()
  }

  function editarCargo() {
    if (!selecionado) return

    const cargo =
      cargosDisponiveis.find(c => c.id === selecionado) ||
      cargosOcupados.find(c => c.id === selecionado)

    if (!cargo) return

    setNome(cargo.nome)
    setEscolaridade(cargo.requisitos?.escolaridade || "")
    setHardskills(cargo.requisitos?.hardskills || [])
    setSoftskills(cargo.requisitos?.softskills || [])

    setModoEdicao(true)
    setMostrarForm(true)
  }

  function excluirCargo() {
    if (!selecionado) return

    const confirmar = window.confirm("Excluir este cargo?")
    if (!confirmar) return

    const cargo =
      cargosDisponiveis.find(c => c.id === selecionado) ||
      cargosOcupados.find(c => c.id === selecionado)

    adicionarLog(
  "Cargo removido",
  cargo?.nome,
  "alerta"
)

    setCargosDisponiveis(prev => prev.filter(c => c.id !== selecionado))
    setCargosOcupados(prev => prev.filter(c => c.id !== selecionado))

    setColaboradores(prev =>
      prev.map(col =>
        col.cargo?.id === selecionado
          ? { ...col, cargo: null }
          : col
      )
    )

    setSelecionado(null)
  }

  function desatribuirCargo(cargoId) {
    const colaborador = colaboradores.find(
      col => col.cargo?.id === cargoId
    )

    if (!colaborador) return

    const cargo = cargosOcupados.find(c => c.id === cargoId)

    adicionarLog(
  "Desatribuição de cargo",
  `${colaborador.nome} → ${cargo?.nome}`,
  "info"
)

    setColaboradores(prev =>
      prev.map(col =>
        col.id === colaborador.id
          ? { ...col, cargo: null }
          : col
      )
    )

    setCargosOcupados(prev =>
      prev.filter(c => c.id !== cargoId)
    )

    if (cargo) {
  setCargosDisponiveis(prev =>
    prev.some(c => c.id === cargoId)
      ? prev
      : [...prev, cargo]
  )
}
  }

  function limparFormulario() {
    setNome("")
    setEscolaridade("")
    setHardskills([])
    setSoftskills([])
    setModoEdicao(false)
    setMostrarForm(false)
  }

  function getColaboradorDoCargo(cargoId) {
    return colaboradores.find(col => col.cargo?.id === cargoId)
  }

  const hardFiltradas = HARD_SKILLS_DB.filter(skill =>
    skill.toLowerCase().includes(buscaHard.toLowerCase())
  )

  const softFiltradas = SOFT_SKILLS_DB.filter(skill =>
    skill.toLowerCase().includes(buscaSoft.toLowerCase())
  )

  const filtradosDisponiveis = cargosDisponiveis
    .filter(c => c.nome.toLowerCase().includes(busca.toLowerCase()))
    .sort((a, b) => a.nome.localeCompare(b.nome))

  const filtradosOcupados = cargosOcupados
    .filter(c => c.nome.toLowerCase().includes(busca.toLowerCase()))
    .sort((a, b) => a.nome.localeCompare(b.nome))

  return (
    <div className="page">
      <div className="cargos-container" ref={containerRef}>

        <div className="header">
          <h1>Cargos</h1>

          <input
            placeholder="Buscar cargo..."
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
          />

          <button onClick={() => {
            limparFormulario()
            setMostrarForm(true)
          }}>
            + Novo
          </button>
        </div>

        <div className="listas-cargos">

          {/* DISPONÍVEIS */}
          <div className="bloco-cargos">
            <h2>Disponíveis</h2>

            {filtradosDisponiveis.map(cargo => (
              <div
                key={cargo.id}
                className={`cargo-card ${selecionado === cargo.id ? "ativo" : ""}`}
                onClick={() =>
                  setSelecionado(selecionado === cargo.id ? null : cargo.id)
                }
              >
                <h3>{cargo.nome}</h3>

                {selecionado === cargo.id && (
                  <div className="detalhes">

                    <p><strong>Escolaridade:</strong> {cargo.requisitos?.escolaridade || "Não informado"}</p>
                    <p><strong>Hard Skills:</strong> {(cargo.requisitos?.hardskills || []).join(", ") || "Nenhuma"}</p>
                    <p><strong>Soft Skills:</strong> {(cargo.requisitos?.softskills || []).join(", ") || "Nenhuma"}</p>

                    <div className="acoes">
                      <button onClick={(e) => {
                        e.stopPropagation()
                        editarCargo()
                      }}>
                        Editar
                      </button>

                      <button onClick={(e) => {
                        e.stopPropagation()
                        excluirCargo()
                      }}>
                        Excluir
                      </button>
                    </div>

                  </div>
                )}
              </div>
            ))}
          </div>

          {/* OCUPADOS */}
          <div className="bloco-cargos">
            <h2>Ocupados</h2>

            {filtradosOcupados.map(cargo => {
              const colaborador = getColaboradorDoCargo(cargo.id)
              const match = calcularMatch(colaborador, cargo)

              return (
                <div
                  key={cargo.id}
                  className={`cargo-card ${selecionado === cargo.id ? "ativo" : ""}`}
                  onClick={() =>
                    setSelecionado(selecionado === cargo.id ? null : cargo.id)
                  }
                >
                  <div className="topo">
                    <h3>{cargo.nome}</h3>

                    <span className={`colab-nome ${colaborador ? "ocupado" : "vago"}`}>
                      {colaborador?.nome || "Vago"}
                    </span>
                  </div>

                  {selecionado === cargo.id && (
  <div className="detalhes">

    <p><strong>Ocupado por:</strong> {colaborador?.nome || "Ninguém"}</p>

    <p>
      <strong>Compatibilidade:</strong>{" "}
      <span style={{
        color: match >= 70 ? "limegreen" :
               match >= 40 ? "orange" : "red"
      }}>
        {match}%
      </span>
    </p>

    <div className="bloco-skills">
      <p><strong>🎯 Requisitos do Cargo</strong></p>

      <p>
        <strong>Hard Skills:</strong>{" "}
        {(cargo.requisitos?.hardskills || []).length
          ? cargo.requisitos.hardskills.join(", ")
          : "Nenhuma"}
      </p>

      <p>
        <strong>Soft Skills:</strong>{" "}
        {(cargo.requisitos?.softskills || []).length
          ? cargo.requisitos.softskills.join(", ")
          : "Nenhuma"}
      </p>
    </div>

    <div className="bloco-skills">
      <p><strong>👤 Skills do Colaborador</strong></p>

      <p>
        <strong>Hard Skills:</strong>{" "}
        {(colaborador?.hardskills || []).length
          ? colaborador.hardskills.join(", ")
          : "Nenhuma"}
      </p>

      <p>
        <strong>Soft Skills:</strong>{" "}
        {(colaborador?.softskills || []).length
          ? colaborador.softskills.join(", ")
          : "Nenhuma"}
      </p>
    </div>

    <p><strong>Escolaridade:</strong> {cargo.requisitos?.escolaridade || "Não informado"}</p>

    <div className="acoes">
      <button onClick={(e) => {
        e.stopPropagation()
        editarCargo()
      }}>
        Editar
      </button>

      <button onClick={(e) => {
        e.stopPropagation()
        desatribuirCargo(cargo.id)
      }}>
        Desatribuir
      </button>
    </div>

  </div>
)}
                </div>
              )
            })}
          </div>

        </div>

        {mostrarForm && (
          <div className="modal-overlay" onClick={limparFormulario}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>

              <h3>{modoEdicao ? "Editar Cargo" : "Novo Cargo"}</h3>

              <input value={nome} onChange={e => setNome(e.target.value)} placeholder="Nome" />

              <select value={escolaridade} onChange={e => setEscolaridade(e.target.value)}>
                <option value="">Escolaridade</option>
                <option>Ensino Médio</option>
                <option>Técnico</option>
                <option>Superior</option>
              </select>

              <div className="select-custom">
                <div className="select-box" onClick={() => setAbrirHard(!abrirHard)}>
                  {hardskills.length ? hardskills.join(", ") : "Selecionar Hard Skills"}
                </div>

                {abrirHard && (
                  <div className="select-dropdown">
                    <input placeholder="Buscar..." value={buscaHard} onChange={e => setBuscaHard(e.target.value)} />

                    {hardFiltradas.map(skill => (
                      <div
                        key={skill}
                        className={`option ${hardskills.includes(skill) ? "ativo" : ""}`}
                        onClick={() => toggleSkill(skill, hardskills, setHardskills)}
                      >
                        {skill}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="select-custom">
                <div className="select-box" onClick={() => setAbrirSoft(!abrirSoft)}>
                  {softskills.length ? softskills.join(", ") : "Selecionar Soft Skills"}
                </div>

                {abrirSoft && (
                  <div className="select-dropdown">
                    <input placeholder="Buscar..." value={buscaSoft} onChange={e => setBuscaSoft(e.target.value)} />

                    {softFiltradas.map(skill => (
                      <div
                        key={skill}
                        className={`option ${softskills.includes(skill) ? "ativo" : ""}`}
                        onClick={() => toggleSkill(skill, softskills, setSoftskills)}
                      >
                        {skill}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="modal-actions">
                <button onClick={salvarCargo}>
                  {modoEdicao ? "Salvar alterações" : "Salvar"}
                </button>

                <button onClick={limparFormulario}>
                  Cancelar
                </button>
              </div>

            </div>
          </div>
        )}

      </div>
    </div>
  )
}

export default Cargos