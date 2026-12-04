import { useState, useEffect } from "react";
import { login, register } from "../api/auth";

type Props = {
  onLoggedIn: () => void;
  onClose: () => void;
};

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export default function AuthForm({ onLoggedIn, onClose }: Props) {
  const [isRegister, setIsRegister] = useState(false);
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // close on Escape key
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  function validate(): string {
    if (isRegister && username.trim().length < 3) return "Username must be at least 3 characters";
    if (!EMAIL_REGEX.test(email.trim())) return "Please enter a valid email";
    if (password.length < 6) return "Password must be at least 6 characters";
    return "";
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const problem = validate();
    if (problem) {
      setError(problem);
      return;
    }
    setError("");
    setLoading(true);
    try {
      if (isRegister) await register(username.trim(), email.trim(), password);
      else await login(email.trim(), password);
      onLoggedIn();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <form
        className="modal"
        onClick={(e) => e.stopPropagation()}
        onSubmit={handleSubmit}
        noValidate
      >
        <button type="button" className="modal-close" onClick={onClose}>
          ✕
        </button>
        <h2 className="modal-title">{isRegister ? "CREATE ACCOUNT" : "LOGIN"}</h2>

        {isRegister && (
          <input
            className="modal-input"
            placeholder="Username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />
        )}
        <input
          className="modal-input"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <input
          className="modal-input"
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        {error && <p className="modal-error">{error}</p>}

        <button type="submit" className="btn modal-submit" disabled={loading}>
          {loading ? "..." : isRegister ? "Register" : "Login"}
        </button>

        <p className="modal-switch">
          {isRegister ? "Already have an account? " : "New here? "}
          <span
            onClick={() => {
              setIsRegister(!isRegister);
              setError("");
            }}
          >
            {isRegister ? "Login" : "Create account"}
          </span>
        </p>
      </form>
    </div>
  );
}