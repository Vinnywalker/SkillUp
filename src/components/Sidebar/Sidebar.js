import "./Sidebar.css"
import { FiHome, FiUsers, FiAward, FiClipboard, FiBarChart2, FiDatabase } from "react-icons/fi"
import { Link } from "react-router-dom"


function Sidebar({ isOpen }) {

  return (
    <aside className={`sidebar ${isOpen ? "open" : ""}`}>

      <ul>

        <li>
          <Link to="/">
            <FiHome /> Menu
          </Link>
        </li>

         <li>
        <Link to="/triagem">
         <FiDatabase/> Análise de Currículos
        </Link>
        </li>
        <li>
          <Link to="/colaboradores">
            <FiUsers /> Colaboradores
          </Link>
        </li>

        <li>
          <Link to="/cargos">
            <FiAward /> Cargos
          </Link>
        </li>

        <li>
          <Link to="/relatorios">
            <FiClipboard /> Relatórios
          </Link>
        </li>

        <li>
          <Link to="/painel">
            <FiBarChart2 /> Painel
          </Link>
        </li>

      </ul>

    </aside>
  )
}

export default Sidebar