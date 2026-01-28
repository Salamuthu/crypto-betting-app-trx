import axios from "axios";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import './Login.css';

function Login() {
    const [form, setForm] = useState({ email: '', password: '' });
    const [error, setError] = useState('');
    const navigate = useNavigate(); // ✅ ADD THIS

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
        setError('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!form.email || !form.password) {
            setError('Please fill in all fields');
            return;
        }

        try {
            const res = await axios.post(
                'http://localhost:3000/api/login',
                form
            );

            const { token } = res.data;
            localStorage.setItem('token', token);

            alert('Login successful');

            // ✅ REDIRECT TO DASHBOARD
            navigate('/dashboard');

        } catch (err) {
            setError('Login failed. Check your credentials.');
        }
    };

    return (
        <div className="login-page">
            <form className="login-form" onSubmit={handleSubmit}>
                <h2>Log In</h2>

                <input
                    type="email"
                    name="email"
                    placeholder="Email"
                    value={form.email}
                    onChange={handleChange}
                    required
                />

                <input
                    type="password"
                    name="password"
                    placeholder="Password"
                    value={form.password}
                    onChange={handleChange}
                    required
                />

                {error && <p className="error-message">{error}</p>}

                <button type="submit">Log In</button>
            </form>
        </div>
    );
}

export default Login;
