import { useState } from "react";
import { login, register } from "../api/auth";

type Props = { onLoggedIn: () => void };

export default function AuthForm({ onLoggedIn }: Props) {
  const [isRegister, setIsRegister] = useState(false);
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit() {
    setError("");
    try {
      if (isRegister) await register(username, email, password);
      else await login(email, password);
      onLoggedIn();
    } catch (e) {
      setError((e as Error).message);
    }
  }

  return (
    <div>
      <h3>{isRegister ? "Register" : "Login"}</h3>
      {isRegister && (
        <input placeholder="Username" value={username} onChange={(e) => setUsername(e.target.value)} />
      )}
      <input placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
      <input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} />
      <button onClick={handleSubmit}>{isRegister ? "Register" : "Login"}</button>
      <button onClick={() => setIsRegister(!isRegister)}>
        {isRegister ? "I have an account" : "Create account"}
      </button>
      {error && <p>{error}</p>}
    </div>
  );
}