import "./Navbar.css"
import { FiMenu, FiLogOut } from "react-icons/fi"

function Navbar({ toggleSidebar, onLogout }) {
  return (
    <header className="navbar">

      <div className="nav-left">
        <button className="menu-btn" onClick={toggleSidebar}>
          <FiMenu />
        </button>

        <h2 className="logo">SkillUp</h2>
      </div>

      <div className="nav-right">
        <button className="logout" onClick={onLogout}>
          <FiLogOut />
          Sair
        </button>
      </div>

    </header>
  )
}

export default Navbar