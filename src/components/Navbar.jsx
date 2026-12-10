import { Link } from "react-router-dom";
import {Navbar,Container,Button} from 'react-bootstrap'

const CustomNavbar = ({ theme, onToggle }) => {
  const isDark = theme === "dark";
  return (
    <div>
      <Navbar className="pg-navbar"
        position: "fixed",
    top: 0,
    left: 0,
    right: 0,
    width: "100%",
    zIndex: 1030,
    backgroundColor: isDark
      ? "rgba(15, 23, 42, 0.85)"
      : "rgba(245, 235, 224, 0.88)",
    backdropFilter: "blur(10px)",
    boxShadow: isDark
      ? "0 6px 20px rgba(0, 0, 0, 0.45)"
      : "0 6px 20px rgba(15, 23, 42, 0.08)",
  }}>
        <Container className="d-flex align-items-center flex-wrap gap-3">
          <Link to="/" className="text-decoration-none fw-bold fs-4">PortfolioGenie</Link>

          <div className="d-flex align-items-center gap-3">
            <a href="/#features" className="text-decoration-none">Features</a>
            <a href="/#templates" className="text-decoration-none">Templates</a>
          </div>

          <Button variant={"outline-secondary"} size="sm" onClick={onToggle}>
            {theme === "light" ? "Dark" : "Light"}
          </Button>

          <Link to="/builder" className="btn btn-primary btn-sm pg-nav-cta">Start building</Link>

        </Container>
      </Navbar>
    </div>
  )
}

export default CustomNavbar
