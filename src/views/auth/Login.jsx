// // src/views/auth/Login.jsx
// import React, { useState } from 'react';
// import { loginUser } from '../../services/api';
// import './Login.css'; // This imports your clean CSS file

// function Login() {
//     const [email, setEmail] = useState('');
//     const [password, setPassword] = useState('');
//     const [error, setError] = useState('');
//     const [loading, setLoading] = useState(false);

//     const handleSubmit = async (e) => {
//         e.preventDefault();
//         setError('');
//         setLoading(true);

//         try {
//             const data = await loginUser({ email, password });
            
//             // Store user details in localStorage
//             localStorage.setItem('user', JSON.stringify(data.user));

//             // Redirect dynamically based on the verified role returned by the backend
//             if (data.user.role === 'admin') {
//                 window.location.href = '/admin';
//             } else if (data.user.role === 'manager') {
//                 window.location.href = '/manager';
//             } else if (data.user.role === 'employee') {
//                 window.location.href = '/employee';
//             }

//         } catch (err) {
//             setError(err.response?.data?.message || 'Something went wrong. Try again.');
//         } finally {
//             setLoading(false);
//         }
//     };

//     return (
//         <div className="login-container"> {/* FIXED: Changed from classStyle to className */}
//             <h2>Garage System Login</h2>
            
//             {error && <div className="error-message">{error}</div>} {/* FIXED */}

//             <form onSubmit={handleSubmit}>
//                 <div className="form-group"> {/* FIXED */}
//                     <label>Email Address:</label>
//                     <input 
//                         type="email" 
//                         value={email}
//                         onChange={(e) => setEmail(e.target.value)}
//                         required 
//                     />
//                 </div>

//                 <div className="form-group"> {/* FIXED */}
//                     <label>Password:</label>
//                     <input 
//                         type="password" 
//                         value={password}
//                         onChange={(e) => setPassword(e.target.value)}
//                         required 
//                     />
//                 </div>

//                 <button type="submit" disabled={loading} className="login-btn"> {/* FIXED */}
//                     {loading ? 'Logging in...' : 'Sign In'}
//                 </button>
//             </form>
//         </div>
//     );
// }

// export default Login;
// src/views/auth/Login.jsx
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './Login.css';

function Login() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const res = await fetch('http://localhost:5000/api/users/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            });

            const data = await res.json();

            if (res.ok) {
                // 1. User እና Token በ localStorage አስቀምጥ
                localStorage.setItem('user', JSON.stringify(data.user));
                localStorage.setItem('token', data.token);

                // 2. በ App.jsx በተቀመጠው ራውት መሰረት ወደ ትክክለኛው ገጽ ላክ
                if (data.user.role === 'admin') navigate('/admin');
                else if (data.user.role === 'manager') navigate('/manager');
                else if (data.user.role === 'employee') navigate('/employee');
            } else {
                setError(data.message || "Invalid credentials");
            }
        } catch (err) {
            setError("Connection error. Check your backend.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-container">
            <h2>Garage System Login</h2>
            {error && <div className="error-message">{error}</div>}
            <form onSubmit={handleSubmit}>
                <div className="form-group">
                    <label>Email:</label>
                    <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
                </div>
                <div className="form-group">
                    <label>Password:</label>
                    <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
                </div>
                <button type="submit" disabled={loading} className="login-btn">
                    {loading ? 'Logging in...' : 'Sign In'}
                </button>
            </form>
        </div>
    );
}

export default Login;