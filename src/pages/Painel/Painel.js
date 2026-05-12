import "./Painel.css"

import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid
} from "recharts"

function Painel({ colaboradores, cargosOcupados, cargos = [] }) {

  // ==============================
  // 🧠 MATCH (igual ao de cargos)
  // ==============================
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

    const score =
      (hardMatch / totalHard) * 0.7 +
      (softMatch / totalSoft) * 0.3

    return Math.round(score * 100)
  }

  // ==============================
  // 📊 MÉTRICAS GERAIS
  // ==============================
  const totalColaboradores = colaboradores.length

  const matches = colaboradores.map(col => {
    const cargo = cargosOcupados.find(c => c.id === col.cargo?.id)
    return calcularMatch(col, cargo)
  })

  const mediaMatch =
    matches.length > 0
      ? Math.round(matches.reduce((a, b) => a + b, 0) / matches.length)
      : 0

  // ==============================
  // 🏆 TOP COLABORADORES
  // ==============================
  const ranking = colaboradores
    .map(col => {
      const cargo = cargosOcupados.find(c => c.id === col.cargo?.id)
      return {
        nome: col.nome,
        match: calcularMatch(col, cargo)
      }
    })
    .sort((a, b) => b.match - a.match)
    .slice(0, 5)

  // ==============================
  // 📉 LACUNAS DE SKILLS
  // ==============================
  const lacunas = {}

  cargosOcupados.forEach(cargo => {
    const col = colaboradores.find(c => c.cargo?.id === cargo.id)
    if (!col) return

    const requisitos = [
      ...(cargo.requisitos?.hardskills || []),
      ...(cargo.requisitos?.softskills || [])
    ]

    requisitos.forEach(skill => {
      const possui =
        col.hardskills?.includes(skill) ||
        col.softskills?.includes(skill)

      if (!possui) {
        lacunas[skill] = (lacunas[skill] || 0) + 1
      }
    })
  })

  const topLacunas = Object.entries(lacunas)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)

  // ==============================
  // 📊 DADOS DOS GRÁFICOS
  // ==============================
  const totalCargos = cargos.length || cargosOcupados.length
  const cargosPreenchidos = cargosOcupados.length
  const cargosVazios = Math.max(totalCargos - cargosPreenchidos, 0)

  const compatibilidadeData = colaboradores
    .map(col => {
      const cargo = cargosOcupados.find(c => c.id === col.cargo?.id)

      return {
        nome:
          col.nome.length > 10
            ? col.nome.substring(0, 10) + "..."
            : col.nome,
        match: calcularMatch(col, cargo)
      }
    })
    .sort((a, b) => b.match - a.match)
    .slice(0, 8)

  // ==============================
  // 🎯 RENDER
  // ==============================
  return (
    <div className="page">
      <div className="painel-container">

        <h1>Painel</h1>

        {/* 📊 CARDS */}
        <div className="cards">

          <div className="card">
            <h3>👥 Colaboradores</h3>
            <p>{totalColaboradores}</p>
          </div>

          <div className="card">
            <h3>📈 Média de Match</h3>
            <p>{mediaMatch}%</p>
          </div>

        </div>

        {/* 🏆 RANKING */}
        <div className="bloco">
          <h2>🏆 Top Colaboradores</h2>

          {ranking.length === 0 ? (
            <p>Nenhum dado...</p>
          ) : (
            ranking.map((r, i) => (
              <div key={i} className="linha">
                <span>{i + 1}º - {r.nome}</span>
                <span>{r.match}%</span>
              </div>
            ))
          )}
        </div>

        {/* 📉 LACUNAS */}
        <div className="bloco">
          <h2>📉 Maiores Lacunas de Skills</h2>

          {topLacunas.length === 0 ? (
            <p>Nenhuma lacuna identificada 🎉</p>
          ) : (
            topLacunas.map(([skill, qtd], i) => (
              <div key={i} className="linha">
                <span>{skill}</span>
                <span>{qtd} faltando</span>
              </div>
            ))
          )}
        </div>

        {/* ==========================================
            📊 GRÁFICOS ADICIONADOS NO FINAL
           ========================================== */}
        <div className="graficos-grid">

          {/* 🥧 Cargos Preenchidos x Vazios */}
          <div className="bloco">
            <h2>💼 Cargos Preenchidos x Vazios</h2>

            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={[
                    {
                      name: "Preenchidos",
                      value: cargosPreenchidos
                    },
                    {
                      name: "Vazios",
                      value: cargosVazios
                    }
                  ]}
                  dataKey="value"
                  nameKey="name"
                  outerRadius={100}
                  label
                >
                  <Cell fill="#00e676" />
                  <Cell fill="#ff5252" />
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>

          {/* 🎯 Compatibilidade dos Colaboradores com a Vaga */}
          <div className="bloco">
            <h2>🎯 Compatibilidade dos Colaboradores com a Vaga</h2>

            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={compatibilidadeData}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="rgba(255,255,255,0.08)"
                />
                <XAxis
                  dataKey="nome"
                  stroke="#ffffff"
                />
                <YAxis
                  stroke="#ffffff"
                  domain={[0, 100]}
                  label={{
                    value: "%",
                    angle: -90,
                    position: "insideLeft",
                    fill: "#ffffff"
                  }}
                />
                <Tooltip
                  formatter={(value) => [
                    `${value}%`,
                    "Compatibilidade"
                  ]}
                  contentStyle={{
                    backgroundColor: "#2d2e31",
                    border: "none",
                    borderRadius: "8px",
                    color: "#ffffff"
                  }}
                />
                <Bar
                  dataKey="match"
                  fill="#4f8cff"
                  radius={[8, 8, 0, 0]}
                  name="Compatibilidade"
                />
              </BarChart>
            </ResponsiveContainer>

            <p
              style={{
                marginTop: "10px",
                fontSize: "14px",
                color: "#bdbdbd",
                textAlign: "center"
              }}
            >
              Percentual de aderência entre cada colaborador e os requisitos do cargo que ocupa.
            </p>
          </div>

        </div>

      </div>
    </div>
  )
}

export default Painel