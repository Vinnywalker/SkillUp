import "./Colaboradores.css"
import { useState, useRef, useEffect } from "react"

function Colaboradores({
  colaboradores,
  setColaboradores,
  cargosDisponiveis,
  setCargosDisponiveis,
  cargosOcupados,
  setCargosOcupados,
  adicionarLog
}) {

  const [nome, setNome] = useState("")
  const [empresaId, setEmpresaId] = useState("")
  const [cargoId, setCargoId] = useState("")

  const [hardskills, setHardskills] = useState([])
  const [softskills, setSoftskills] = useState([])

  const [buscaHard, setBuscaHard] = useState("")
  const [buscaSoft, setBuscaSoft] = useState("")

  const [busca, setBusca] = useState("")
  const [selecionado, setSelecionado] = useState(null)

  const [mostrarForm, setMostrarForm] = useState(false)
  const [modoEdicao, setModoEdicao] = useState(false)

  const containerRef = useRef(null)

  const [abrirHard, setAbrirHard] = useState(false)
  const [abrirSoft, setAbrirSoft] = useState(false)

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

  // ==============================
  // 💾 SALVAR
  // ==============================
  function salvarColaborador() {
    if (!nome || !empresaId || !cargoId) return

    const novoCargo =
      cargosDisponiveis.find(c => c.id === Number(cargoId)) ||
      cargosOcupados.find(c => c.id === Number(cargoId))

    if (!novoCargo) return

    const jaEmUso = colaboradores.some(
      col =>
        col.cargo?.id === novoCargo.id &&
        (!modoEdicao || col.id !== selecionado)
    )

    if (jaEmUso) {
      alert("Este cargo já está ocupado!")
      adicionarLog(
  "Tentativa inválida",
  `Cargo ${novoCargo.nome} já está ocupado`,
  "alerta"
)
      return
    }

    if (modoEdicao) {
      const colaboradorAtual = colaboradores.find(c => c.id === selecionado)
      const cargoAntigo = colaboradorAtual?.cargo

      setColaboradores(prev =>
        prev.map(col =>
          col.id === selecionado
            ? { ...col, nome, empresaId, cargo: novoCargo, hardskills, softskills }
            : col
        )
      )

      // 🔥 LOG DETALHADO
      if (cargoAntigo?.id !== novoCargo.id) {
        adicionarLog(
  `${colaboradorAtual.nome} → ${novoCargo.nome}`,
  `antes: ${cargoAntigo?.nome || "Sem cargo"}`,
  "info"
)
if (cargoAntigo && cargoAntigo.id !== novoCargo.id) {
  setCargosDisponiveis(prev =>
    prev.some(c => c.id === cargoAntigo.id)
      ? prev
      : [...prev, cargoAntigo]
  )

  setCargosOcupados(prev =>
    prev.filter(c => c.id !== cargoAntigo.id)
  )
}
      } else {
        adicionarLog(
  `✏️ ${nome} atualizado`,
  "Dados do colaborador alterados",
  "info"
)
      }

    } else {
      const novo = {
        id: Date.now(),
        nome,
        empresaId,
        cargo: novoCargo,
        hardskills,
        softskills
      }

      setColaboradores(prev => [...prev, novo])

      // 🔥 LOG BONITÃO
      adicionarLog(
  `🆕 ${nome} criado`,
  `Cargo: ${novoCargo.nome}`,
  "sucesso"
)
    }

    setCargosDisponiveis(prev => prev.filter(c => c.id !== novoCargo.id))
    setCargosOcupados(prev =>
      prev.some(c => c.id === novoCargo.id) ? prev : [...prev, novoCargo]
    )

    limparFormulario()
  }

  // ==============================
  // ❌ EXCLUIR
  // ==============================
  function excluirColaborador() {
  if (!selecionado) return

  const confirmar = window.confirm("Deseja excluir este colaborador?")
  if (!confirmar) return

  const col = colaboradores.find(c => c.id === selecionado)

  // 🔥 devolve o cargo para disponíveis
  if (col?.cargo) {
    setCargosDisponiveis(prev =>
      prev.some(c => c.id === col.cargo.id)
        ? prev
        : [...prev, col.cargo]
    )

    setCargosOcupados(prev =>
      prev.filter(c => c.id !== col.cargo.id)
    )
  }

  adicionarLog(
    `🗑️ ${col?.nome} removido`,
    "Colaborador excluído do sistema",
    "alerta"
  )

  setColaboradores(prev => prev.filter(c => c.id !== selecionado))
  setSelecionado(null)
}

  function editarColaborador() {
    if (!selecionado) return

    const col = colaboradores.find(c => c.id === selecionado)
    if (!col) return

    setNome(col.nome)
    setEmpresaId(col.empresaId)
    setCargoId(col.cargo?.id || "")
    setHardskills(col.hardskills || [])
    setSoftskills(col.softskills || [])

    setModoEdicao(true)
    setMostrarForm(true)
  }

  function limparFormulario() {
    setNome("")
    setEmpresaId("")
    setCargoId("")
    setHardskills([])
    setSoftskills([])
    setModoEdicao(false)
    setMostrarForm(false)
  }

  function toggleDropdown(tipo) {
    if (tipo === "hard") {
      setAbrirHard(prev => !prev)
      setAbrirSoft(false)
    } else {
      setAbrirSoft(prev => !prev)
      setAbrirHard(false)
    }
  }

  const hardFiltradas = HARD_SKILLS_DB.filter(skill =>
    skill.toLowerCase().includes(buscaHard.toLowerCase())
  )

  const softFiltradas = SOFT_SKILLS_DB.filter(skill =>
    skill.toLowerCase().includes(buscaSoft.toLowerCase())
  )

  const filtrados = colaboradores
    .filter(col => col.nome?.toLowerCase().includes(busca.toLowerCase()))
    .sort((a, b) => a.nome.localeCompare(b.nome))

  return (
    <div className="page">

      <div className="colab-container" ref={containerRef}>

        <div className="header">
          <h1>Colaboradores</h1>

          <input
            placeholder="Buscar..."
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

        <div className="listas-colaboradores">


  {/* ==========================
      COM CARGO
  ========================== */}

  <div className="bloco-colaboradores">

    <h2>
      Com Cargo
    </h2>


    <div className="lista-colaboradores">

      {filtrados
        .filter(col => col.cargo)
        .map(col => (

        <div
          key={col.id}
          className={`colab-card ${selecionado === col.id ? "ativo" : ""}`}
          onClick={() =>
            setSelecionado(
              selecionado === col.id ? null : col.id
            )
          }
        >


          <div className="topo">

            <h3>
              {col.nome}
            </h3>


            <span className="colab-nome ocupado">
              {col.cargo.nome}
            </span>

          </div>


          {selecionado === col.id && (

            <div className="detalhes">

              <p>
                <strong>Cargo:</strong>{" "}
                {col.cargo.nome}
              </p>


              <p>
                <strong>Hardskills:</strong>{" "}
                {(col.hardskills || []).join(", ") || "Nenhuma"}
              </p>


              <p>
                <strong>Softskills:</strong>{" "}
                {(col.softskills || []).join(", ") || "Nenhuma"}
              </p>


              <div className="acoes">

                <button
                  onClick={(e)=>{
                    e.stopPropagation()
                    editarColaborador()
                  }}
                >
                  Editar
                </button>


                <button
                  onClick={(e)=>{
                    e.stopPropagation()
                    excluirColaborador()
                  }}
                >
                  Excluir
                </button>

              </div>


            </div>

          )}


        </div>

      ))}

    </div>

  </div>



  {/* ==========================
      SEM CARGO
  ========================== */}


  <div className="bloco-colaboradores">

    <h2>
      Sem Cargo
    </h2>


    <div className="lista-colaboradores">


      {filtrados
        .filter(col => !col.cargo)
        .map(col => (

        <div
          key={col.id}
          className={`colab-card ${selecionado === col.id ? "ativo" : ""}`}
          onClick={() =>
            setSelecionado(
              selecionado === col.id ? null : col.id
            )
          }
        >


          <div className="topo">

            <h3>
              {col.nome}
            </h3>


            <span className="colab-nome">
              Sem cargo
            </span>


          </div>



          {selecionado === col.id && (

            <div className="detalhes">


              <p>
                <strong>ID:</strong>{" "}
                {col.empresaId}
              </p>


              <p>
                <strong>Hardskills:</strong>{" "}
                {(col.hardskills || []).join(", ") || "Nenhuma"}
              </p>


              <p>
                <strong>Softskills:</strong>{" "}
                {(col.softskills || []).join(", ") || "Nenhuma"}
              </p>



              <div className="acoes">

                <button
                  onClick={(e)=>{
                    e.stopPropagation()
                    editarColaborador()
                  }}
                >
                  Editar
                </button>


                <button
                  onClick={(e)=>{
                    e.stopPropagation()
                    excluirColaborador()
                  }}
                >
                  Excluir
                </button>


              </div>


            </div>

          )}


        </div>

      ))}


    </div>


  </div>


</div>

        {/* modal permanece igual */}
        {mostrarForm && (
          <div className="modal-overlay" onClick={limparFormulario}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>

              <h3>{modoEdicao ? "Editar Colaborador" : "Novo Colaborador"}</h3>

              <input value={nome} onChange={e => setNome(e.target.value)} placeholder="Nome" />
              <input value={empresaId} onChange={e => setEmpresaId(e.target.value)} placeholder="ID Empresa" />

              <select value={cargoId} onChange={e => setCargoId(e.target.value)}>
                <option value="">Cargo</option>
                {[...cargosDisponiveis, ...cargosOcupados].map(c => (
                  <option key={c.id} value={c.id}>{c.nome}</option>
                ))}
              </select>

              {/* HARD */}
              <div className="select-custom">
                <div className="select-box" onClick={() => toggleDropdown("hard")}>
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

              {/* SOFT */}
              <div className="select-custom">
                <div className="select-box" onClick={() => toggleDropdown("soft")}>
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
                <button onClick={salvarColaborador}>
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

export default Colaboradores