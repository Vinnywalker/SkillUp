import "./Triagem.css"

function Triagem({
  analises = [],
  setAnalises,
  setColaboradores
}) {

  function aprovarCandidato(candidato) {

    const novoColaborador = {
      id: Date.now(),

      nome: candidato.nome,

      empresaId: Math.floor(
        1000 + Math.random() * 9000
      ).toString(),

      cargo: null,

      hardskills: candidato.hardSkills,
      softskills: candidato.softSkills
    }

    setColaboradores(prev => [
      novoColaborador,
      ...prev
    ])

    setAnalises(prev =>
      prev.filter(a => a.id !== candidato.id)
    )
  }

  function rejeitarCandidato(id) {

    setAnalises(prev =>
      prev.filter(a => a.id !== id)
    )
  }

  return (
    <div className="page">

      <div className="triagem-container">

        <div className="triagem-topo">

          <h1>Análise de Currículos</h1>

          <span>
            {analises.length} análises pendentes
          </span>

        </div>

        <div className="triagem-grid">

          {analises.length === 0 ? (

            <div className="vazio">

              <h2>Nenhuma análise pendente</h2>

              <p>
                Os currículos enviados aparecerão aqui.
              </p>

            </div>

          ) : (

            analises.map(candidato => (

              <div
                className="candidato-card"
                key={candidato.id}
              >

                <div className="card-topo">

                  <div>
                    <h2>{candidato.nome}</h2>

                    <span>
                      {candidato.data}
                    </span>
                  </div>

                  <div className="status">
                    {candidato.status}
                  </div>

                </div>

                {/* HARD */}
                <div className="skills-bloco">

                  <h3>Hard Skills</h3>

                  <div className="tags">

                    {candidato.hardSkills.map(skill => (
                      <span key={skill}>
                        {skill}
                      </span>
                    ))}

                  </div>

                </div>

                {/* SOFT */}
                <div className="skills-bloco">

                  <h3>Soft Skills</h3>

                  <div className="tags">

                    {candidato.softSkills.map(skill => (
                      <span key={skill}>
                        {skill}
                      </span>
                    ))}

                  </div>

                </div>

                <div className="acoes">

                  <button
                    className="aprovar"
                    onClick={() =>
                      aprovarCandidato(candidato)
                    }
                  >
                    Aprovar
                  </button>

                  <button
                    className="rejeitar"
                    onClick={() =>
                      rejeitarCandidato(candidato.id)
                    }
                  >
                    Rejeitar
                  </button>

                </div>

              </div>

            ))

          )}

        </div>

      </div>

    </div>
  )
}

export default Triagem