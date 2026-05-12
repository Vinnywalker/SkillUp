// Importa o arquivo de estilos específico da tela de login
import "./Login.css"

// Importa a imagem da logo que está na pasta assets
import logo from "../../assets/logo3.jpg"

// Componente Login recebe uma função onLogin como propriedade (prop)
// Essa função vem do App.js e será chamada quando o usuário clicar em "Entrar"
function Login({ onLogin }) {

  return (
    // Container principal da tela (ocupa a tela inteira)
    <div className="login-container">

      {/* Caixa central do login */}
      <div className="login-box">

        {/* Área da logo */}
        <div className="login-logo">

          {/* Exibe a imagem importada */}
          <img src={logo} alt="SkillUp Logo" />

        </div>

        {/* Formulário de login */}
        <form className="login-form">

          {/* Campo de entrada para o usuário */}
          <input 
            type="text" 
            placeholder="Usuário" 
          />

          {/* Campo de entrada para senha */}
          <input 
            type="password" 
            placeholder="Senha" 
          />

          {/* Botão de login */}
          {/* type="button" evita recarregar a página */}
          {/* onClick chama a função onLogin passada pelo App */}
          <button 
            type="button" 
            onClick={onLogin}
          >
            Entrar
          </button>

        </form>

      </div>

    </div>
  )
}

// Exporta o componente para ser usado em outras partes da aplicação
export default Login