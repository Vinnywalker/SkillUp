import "./UploadCV.css"
import { useState } from "react"
import { FiUploadCloud, FiX } from "react-icons/fi"

function UploadCV({
  analises = [],
  setAnalises
}) {

  const [arquivo, setArquivo] = useState(null)
  const [resultado, setResultado] = useState(null)
  const [loading, setLoading] = useState(false)

  // ==============================
  // 📤 ENVIO PDF
  // ==============================

  async function enviarPDF(file) {

    if (!file) return

    setLoading(true)

    const formData = new FormData()
    formData.append("file", file)

    try {

      const response = await fetch(
        "http://127.0.0.1:8000/upload",
        {
          method: "POST",
          body: formData
        }
      )

      const data = await response.json()

      console.log("🔥 RESPOSTA BACKEND:", data)

      setResultado(data)

      // ==============================
      // 🧠 CRIA NOVA TRIAGEM
      // ==============================

      const novaAnalise = {
        id: Date.now(),

        nome:
          data.nome ||
          file.name.replace(".pdf", ""),

        hardSkills:
          data.hard_skills || [],

        softSkills:
          data.soft_skills || [],

        resumo:
          data.resumo || "",

        data:
          new Date().toLocaleString("pt-BR"),

        status: "Pendente"
      }

      console.log("📦 NOVA ANALISE:", novaAnalise)

      // ==============================
      // 💾 SALVA LOCALSTORAGE
      // ==============================

      const analisesAtuais =
        JSON.parse(
          localStorage.getItem("analises")
        ) || []

      const novasAnalises = [
        novaAnalise,
        ...analisesAtuais
      ]

      localStorage.setItem(
        "analises",
        JSON.stringify(novasAnalises)
      )

      // ==============================
      // ⚛️ ATUALIZA ESTADO GLOBAL
      // ==============================

      if (setAnalises) {
        setAnalises(novasAnalises)
      }

    } catch (erro) {

      console.error("❌ ERRO:", erro)

      alert(
        "Erro ao analisar currículo"
      )

    } finally {

      setLoading(false)

    }
  }

  // ==============================
  // 📄 CAPTURA ARQUIVO
  // ==============================

  function handleFile(e) {

    const file = e.target.files[0]

    if (!file) return

    setArquivo(file)

    enviarPDF(file)
  }

  // ==============================
  // 🎨 UI
  // ==============================

  return (
    <>

      {/* ==========================
          📤 BOX UPLOAD
      ========================== */}

      <div className="upload-box">

        <label className="upload-label">

          <input
            type="file"
            accept=".pdf"
            hidden
            onChange={handleFile}
          />

          <FiUploadCloud className="upload-icon" />

          <h3>
            {loading
              ? "Analisando currículo..."
              : "Enviar currículo"}
          </h3>

          <p>
            PDF • IA detecta hard e soft skills
          </p>

          {arquivo && (
            <span className="arquivo-nome">
              {arquivo.name}
            </span>
          )}

        </label>

      </div>

      {/* ==========================
          🧠 MODAL RESULTADO
      ========================== */}

      {resultado && (

        <div
          className="modal-overlay"
          onClick={() => setResultado(null)}
        >

          <div
            className="modal-cv"
            onClick={(e) => e.stopPropagation()}
          >

            {/* FECHAR */}
            <button
              className="fechar-modal"
              onClick={() => setResultado(null)}
            >
              <FiX />
            </button>

            <h2>
              Currículo Analisado
            </h2>

           {/* ======================
    👤 NOME
====================== */}

<div className="resultado-bloco">

  <span className="candidato-label">
    Candidato
  </span>

  <h3 className="candidato-nome">
    {resultado.nome || arquivo?.name}
  </h3>

  <p className="candidato-status">
    Salvo automaticamente na Análise
  </p>

</div>

            {/* ======================
                🛠 HARD SKILLS
            ====================== */}

            <div className="skills-section">

              <h3>Hard Skills</h3>

              <div className="tags">

                {resultado.hard_skills?.length ? (

                  resultado.hard_skills.map(
                    (skill, index) => (
                      <span key={index}>
                        {skill}
                      </span>
                    )
                  )

                ) : (

                  <p>
                    Nenhuma encontrada
                  </p>

                )}

              </div>

            </div>

            {/* ======================
                🧠 SOFT SKILLS
            ====================== */}

            <div className="skills-section">

              <h3>Soft Skills</h3>

              <div className="tags">

                {resultado.soft_skills?.length ? (

                  resultado.soft_skills.map(
                    (skill, index) => (
                      <span key={index}>
                        {skill}
                      </span>
                    )
                  )

                ) : (

                  <p>
                    Nenhuma encontrada
                  </p>

                )}

              </div>

            </div>

            {/* ======================
                📄 RESUMO
            ====================== */}

            {resultado.resumo && (

              <div className="resultado-bloco">

                <h3>Resumo</h3>

                <p>
                  {resultado.resumo}
                </p>

              </div>

            )}

            {/* ======================
                🧬 STATUS
            ====================== */}

            <div className="status-triagem">

              <span>
                ✅ Salvo automaticamente
                na Análise
              </span>

            </div>

          </div>

        </div>

      )}

    </>
  )
}

export default UploadCV