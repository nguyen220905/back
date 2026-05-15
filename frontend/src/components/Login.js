import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { API_URL, USE_JWT } from "../config";
import { saveToken } from "../auth";

function Login({ onLogin }) {
  const [creds, setCreds] = useState({});
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleLogin = async () => {
    try {
      const response = await fetch(`${API_URL}/api/login`, {
        method: "post",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify(creds),
      });
      if (response.ok) {
        if (USE_JWT) {
          const data = await response.json();
          if (data.token) saveToken(data.token);
        }
        onLogin && onLogin({ username: creds.username });
        navigate("/stats");
      } else {
        setError("Invalid username or password!");
      }
    } catch (err) {
      console.error("Login error:", err);
      setError("Login failed!");
    }
  };

  return (
    <div style={{ padding: 10 }}>
      <br />
      <span>Username:</span>
      <br />
      <input
        type="text"
        onChange={(e) => setCreds({ ...creds, username: e.target.value })}
      />
      <br />
      <span>Password:</span>
      <br />
      <input
        type="password"
        onChange={(e) => setCreds({ ...creds, password: e.target.value })}
      />
      <br />
      <br />
      <button onClick={handleLogin}>Login</button>
      <p style={{ color: "red" }}>{error}</p>
    </div>
  );
}

export default Login;
