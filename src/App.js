// ==============================
// 📦 IMPORTAÇÕES
// ==============================

import { useState, useEffect } from "react"
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom"

import "./App.css"

// ==============================
// 📄 PÁGINAS
// ==============================

import Login from "./pages/Login/Login"
import Menu from "./pages/Menu/Menu"
import Colaboradores from "./pages/Colaboradores/Colaboradores"
import Cargos from "./pages/Cargos/Cargos"
import Relatorios from "./pages/Relatorios/Relatorios"
import Painel from "./pages/Painel/Painel"
import Triagem from "./pages/Triagem/Triagem"

// ==============================
// 🧩 COMPONENTES
// ==============================

import Sidebar from "./components/Sidebar/Sidebar"
import Navbar from "./components/Navbar/Navbar"

function App() {

  // ==============================
  // 📌 SIDEBAR
  // ==============================

  const [sidebarOpen, setSidebarOpen] = useState(false)

  // ==============================
  // 🔐 LOGIN
  // ==============================

  const [isLogged, setIsLogged] = useState(() => {
    return localStorage.getItem("isLogged") === "true"
  })

  // ==============================
  // 🧠 LOGS
  // ==============================

  const [logs, setLogs] = useState(() => {

    const saved = localStorage.getItem("logs")

    if (!saved) return []

    const parsed = JSON.parse(saved)

    // 🔥 Corrige logs antigos
    return parsed.map(log => ({
      ...log,
      tipo:
        log.tipo === "erro" || log.tipo === "Alerta"
          ? "alerta"
          : log.tipo
    }))
  })

  function adicionarLog(
    acao,
    detalhes = "",
    tipo = "info"
  ) {

    const novoLog = {
      id: Date.now(),
      acao,
      detalhes,
      tipo,
      data: new Date().toISOString()
    }

    setLogs(prev => [novoLog, ...prev])
  }

  // salva logs
  useEffect(() => {
    localStorage.setItem(
      "logs",
      JSON.stringify(logs)
    )
  }, [logs])

  // ==============================
  // 🧠 TRIAGEM DE CURRÍCULOS
  // ==============================

  const [analises, setAnalises] = useState(() => {

    const saved = localStorage.getItem("analises")

    return saved
      ? JSON.parse(saved)
      : []

  })

  // salva triagem
  useEffect(() => {

    localStorage.setItem(
      "analises",
      JSON.stringify(analises)
    )

  }, [analises])

  // ==============================
  // 🧠 ESTADO GLOBAL
  // ==============================

  const [cargosDisponiveis, setCargosDisponiveis] = useState([
    { id: 1, nome: "Desenvolvedor" },
    { id: 2, nome: "Analista" }
  ])

  const [cargosOcupados, setCargosOcupados] = useState([
    { id: 3, nome: "Gerente" }
  ])

  const [colaboradores, setColaboradores] = useState([
    {
      id: 1,
      nome: "João",
      empresaId: "001",
      cargo: null,
      hardskills: [],
      softskills: []
    },

    {
      id: 2,
      nome: "Maria",
      empresaId: "002",
      cargo: null,
      hardskills: [],
      softskills: []
    },

    {
      id: 3,
      nome: "Carlos",
      empresaId: "003",
      cargo: { id: 3, nome: "Gerente" },
      hardskills: [],
      softskills: []
    }
  ])

  // ==============================
  // 🎯 RENDER
  // ==============================

  return (

    <BrowserRouter>

      {isLogged ? (

        <>

          {/* NAVBAR */}
          <Navbar
            toggleSidebar={() =>
              setSidebarOpen(!sidebarOpen)
            }

            onLogout={() => {

              localStorage.removeItem("isLogged")

              setIsLogged(false)

              adicionarLog(
                "Logout",
                "Usuário saiu do sistema",
                "info"
              )
            }}
          />

          {/* SIDEBAR */}
          <Sidebar isOpen={sidebarOpen} />

          {/* ROTAS */}
          <Routes>

            {/* MENU */}
            <Route
              path="/"
              element={
                <Menu
                  colaboradores={colaboradores}
                  cargosDisponiveis={cargosDisponiveis}
                  cargosOcupados={cargosOcupados}

                  analises={analises}
                  setAnalises={setAnalises}
                />
              }
            />

            {/* COLABORADORES */}
            <Route
              path="/colaboradores"
              element={
                <Colaboradores
                  colaboradores={colaboradores}
                  setColaboradores={setColaboradores}

                  cargosDisponiveis={cargosDisponiveis}
                  setCargosDisponiveis={setCargosDisponiveis}

                  cargosOcupados={cargosOcupados}
                  setCargosOcupados={setCargosOcupados}

                  adicionarLog={adicionarLog}
                />
              }
            />

            {/* CARGOS */}
            <Route
              path="/cargos"
              element={
                <Cargos
                  cargosDisponiveis={cargosDisponiveis}
                  setCargosDisponiveis={setCargosDisponiveis}

                  cargosOcupados={cargosOcupados}
                  setCargosOcupados={setCargosOcupados}

                  colaboradores={colaboradores}
                  setColaboradores={setColaboradores}

                  adicionarLog={adicionarLog}
                />
              }
            />

            {/* RELATÓRIOS */}
            <Route
              path="/relatorios"
              element={
                <Relatorios logs={logs} />
              }
            />

            {/* PAINEL */}
            <Route
              path="/painel"
              element={
                <Painel
                  colaboradores={colaboradores}
                  cargosOcupados={cargosOcupados}
                />
              }
            />

            {/* TRIAGEM */}
            <Route
              path="/triagem"
              element={
                <Triagem
                  analises={analises}
                  setAnalises={setAnalises}
                  colaboradores={colaboradores}
                  setColaboradores={setColaboradores}
                />
              }
            />

            {/* REDIRECT */}
            <Route
              path="*"
              element={<Navigate to="/" />}
            />

          </Routes>

          {/* OVERLAY */}
          {sidebarOpen && (
            <div
              className="overlay"
              onClick={() =>
                setSidebarOpen(false)
              }
            />
          )}

        </>

      ) : (

        <Login
          onLogin={() => {

            localStorage.setItem(
              "isLogged",
              "true"
            )

            setIsLogged(true)

            adicionarLog(
              "Login",
              "Usuário entrou no sistema",
              "sucesso"
            )

          }}
        />

      )}

    </BrowserRouter>
  )
}

export default App