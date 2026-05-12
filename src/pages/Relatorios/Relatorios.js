import "./Relatorios.css"
import { useState } from "react"
import jsPDF from "jspdf"
import autoTable from "jspdf-autotable"

function Relatorios({ logs }) {

  const [filtro, setFiltro] = useState("todos")
  const [dataInicio, setDataInicio] = useState("")
  const [dataFim, setDataFim] = useState("")
  

  // ==============================
  // 🧠 FILTRO DE LOGS
  // ==============================

  function exportarPDF() {
  const doc = new jsPDF()

  // 🧾 Título
  doc.setFontSize(16)
  doc.text("Relatório de Movimentações", 14, 15)

  // 📅 Data de geração
  doc.setFontSize(10)
  doc.text(`Gerado em: ${new Date().toLocaleString("pt-BR")}`, 14, 22)

  // 📊 Dados da tabela
  const dados = logsFiltrados.map(log => [
  limparTexto(formatarData(log.data)),
  limparTexto(log.tipo),
  limparTexto(formatarDescricao(log.acao)),
  limparTexto(log.detalhes || "-")
])

  // 📋 Tabela
  autoTable(doc, {
    startY: 28,
    head: [["Data", "Tipo", "Ação", "Detalhes"]],
    body: dados,
    styles: {
      fontSize: 8
    },
    headStyles: {
      fillColor: [45, 46, 49] // 🔥 seu tema
    }
  })

  // 💾 Salvar
  doc.save("relatorio.pdf")
}
  function filtrarLogs() {
    const agora = new Date()

    return logs.filter(log => {
      const dataLog = new Date(log.data)

      if (filtro === "semana") {
        const semanaAtras = new Date()
        semanaAtras.setDate(agora.getDate() - 7)
        return dataLog >= semanaAtras
      }

      if (filtro === "mes") {
        return (
          dataLog.getMonth() === agora.getMonth() &&
          dataLog.getFullYear() === agora.getFullYear()
        )
      }

      if (filtro === "semestre") {
        const semestreAtras = new Date()
        semestreAtras.setMonth(agora.getMonth() - 6)
        return dataLog >= semestreAtras
      }

      if (filtro === "periodo") {
        if (!dataInicio || !dataFim) return true

        const inicio = new Date(dataInicio)
        const fim = new Date(dataFim)
        fim.setHours(23, 59, 59, 999)

        return dataLog >= inicio && dataLog <= fim
      }

      return true
    })
  }

  const logsFiltrados = logs ? filtrarLogs() : []

  // ==============================
  // 🧾 FORMATAR DATA
  // ==============================
  function formatarData(timestamp) {
  return new Date(timestamp).toLocaleString("pt-BR")
}

  // ==============================
  // 🎨 FORMATAR DESCRIÇÃO (NOVO 🔥)
  // ==============================
  function formatarDescricao(descricao) {
    if (!descricao) return ""

    // substitui "->" por seta bonita
    return descricao.replace(/->/g, "→")
  }

  // ==============================
  // 🎯 COR POR TIPO (NOVO 🔥)
  // ==============================
  function getCorTipo(tipo) {
  switch (tipo) {
    case "sucesso":
      return "#4CAF50"
    case "info":
      return "#2196F3"
    case "alerta":
      return "#f44336"
    default:
      return "#999"
  }
}

function getIcone(tipo) {
  switch (tipo) {
    case "sucesso":
      return "✅"
    case "info":
      return "ℹ️"
    case "alerta":
      return "❌"
    default:
      return "📌"
  }
}
function limparTexto(texto) {
  if (!texto) return ""

  return texto
    .normalize("NFD") // separa acento
    .replace(/[\u0300-\u036f]/g, "") // remove acento
    .replace(/[^\x00-\x7F]/g, "") // remove caracteres estranhos (emoji etc)
}

  return (
    <div className="page">

      <div className="relatorios-container">

        <div className="header">
          <h1>Relatórios</h1>

          <select value={filtro} onChange={(e) => setFiltro(e.target.value)}>
            <option value="todos">Todos</option>
            <option value="semana">Última semana</option>
            <option value="mes">Este mês</option>
            <option value="semestre">Últimos 6 meses</option>
            <option value="periodo">Por período</option>
          </select>
          <button onClick={exportarPDF}>
           Exportar PDF
          </button>
        </div>

        {/* 🔥 FILTRO POR PERÍODO */}
        {filtro === "periodo" && (
          <div className="filtro-periodo">
            <input
              type="date"
              value={dataInicio}
              onChange={(e) => setDataInicio(e.target.value)}
            />

            <input
              type="date"
              value={dataFim}
              onChange={(e) => setDataFim(e.target.value)}
            />
          </div>
        )}

        {/* 📜 LISTA DE LOGS */}
        <div className="lista-logs">

          {logsFiltrados.length === 0 ? (
            <p className="vazio">Nenhuma movimentação encontrada...</p>
          ) : (
            logsFiltrados.map(log => (
                <div key={log.id} className="log-card">

                  <div className="log-topo">
                    <span
                      className="tipo"
                      style={{ color: getCorTipo(log.tipo) }}
                    >
                      {getIcone(log.tipo)} {log.tipo}
                    </span>

                    <span className="data">
                      {formatarData(log.data)}
                    </span>
                  </div>

                  <p className="descricao">
  {formatarDescricao(log.acao)}
  {log.detalhes && ` → ${formatarDescricao(log.detalhes)}`}
</p>

                </div>
              ))
          )}

        </div>

      </div>

    </div>
  )
}

export default Relatorios