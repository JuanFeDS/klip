import { supabase } from '../lib/supabase';

export default function Login({ onSignIn }) {
  return (
    <div className="centro">
      <span className="nombre">Klip</span>
      <h1>Tus pestañas, a salvo</h1>
      <p>Entra para guardarlas y verlas desde cualquier navegador.</p>
      {supabase
        ? <button className="accion fuerte" onClick={onSignIn}>Entrar con Google</button>
        : <p role="alert">Falta configurar Supabase (ver .env.example).</p>}
    </div>
  );
}
