import { Link } from "react-router-dom";

export default function Linkers() {
return (
    <div className="container text-center">
        <h1 > Linkers</h1>
        <hr />
        <p>
            Estamos trabajando en esta funcionalidad. 📡 Próximamente podrás crear murales de links que podrás compartir facilmente con quien quieras!
        </p>
        <br />
        <p>🚀 ¡Mantente atento a las próximas actualizaciones!</p>
        <Link to="/categories" className="btn btn-outline-dark" id="add-info">
            Volver al inicio
        </Link>

        {/* Estilos */}
        <style>
            {`
                .container {
                    max-width: 100%;
                    margin: auto;
                    min-height: 100vh;
                    display: flex;
                    flex-direction: column;
                    justify-content: center;
                    align-items: center;
                }
                h2 {
                    color: #007bff;
                }
                .lead {
                    font-size: 1.2rem;
                }
            `}
        </style>
    </div>
);
}
