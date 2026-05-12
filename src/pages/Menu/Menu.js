import "./Menu.css"

import UploadCV from "../../components/UploadCV/UploadCV"

import {
  FiUsers,
  FiBriefcase,
  FiCheckCircle,
  FiUserX,
} from "react-icons/fi"

function Menu({

  colaboradores = [],
  cargosDisponiveis = [],
  cargosOcupados = [],

  analises = [],
  setAnalises

}) {

  // ==============================
  // 📊 KPIs
  // ==============================

  const totalColaboradores =
    colaboradores.length

  const totalDisponiveis =
    cargosDisponiveis.length

  const totalOcupados =
    cargosOcupados.length

  const colaboradoresComCargo =
    colaboradores.filter(col => col.cargo).length

  const colaboradoresSemCargo =
    totalColaboradores - colaboradoresComCargo

  // ==============================
  // 🎯 CARDS
  // ==============================

  const cards = [

    {
      titulo: "Colaboradores",
      valor: totalColaboradores,
      icone: <FiUsers />
    },

    {
      titulo: "Cargos Disponíveis",
      valor: totalDisponiveis,
      icone: <FiBriefcase />
    },

    {
      titulo: "Cargos Ocupados",
      valor: totalOcupados,
      icone: <FiCheckCircle />
    },

    {
      titulo: "Sem Cargo",
      valor: colaboradoresSemCargo,
      icone: <FiUserX />
    },

  ]

  // ==============================
  // 🎨 UI
  // ==============================

  return (

    <div className="page">

      <div className="menu-container">

        {/* TOPO */}
        <div className="menu-topo">

          <div>

            <h1>
              Menu
            </h1>

          </div>

        </div>

        {/* KPI GRID */}
        <div className="kpi-grid">

          {cards.map((card, index) => (

            <div
              className="kpi-card"
              key={index}
            >

              <div className="kpi-card-top">

                <span className="kpi-titulo">
                  {card.titulo}
                </span>

                <div className="kpi-icon">
                  {card.icone}
                </div>

              </div>

              <h2 className="kpi-value">
                {card.valor}
              </h2>

            </div>

          ))}

        </div>

        {/* ==============================
            📄 UPLOAD CV
        ============================== */}

        <div className="upload-section">

          <div className="upload-topo">

            <div>

              <h2>
                Triagem Inteligente
              </h2>

              <p>
                Faça upload de currículos em PDF
                para extrair hard skills e soft skills
                automaticamente.
              </p>

            </div>

          </div>

          <UploadCV
            analises={analises}
            setAnalises={setAnalises}
          />

        </div>

      </div>

    </div>
  )
}

export default Menu