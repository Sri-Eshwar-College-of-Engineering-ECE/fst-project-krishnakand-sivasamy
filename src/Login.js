import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

function Login() {
    const [values, setValues] = useState({ username: '', password: '' });
    const navigate = useNavigate();

    const handleSubmit = (event) => {
        event.preventDefault();
        axios.post('http://localhost:5000/api/login', values)
        .then(res => {
            if(res.data.status === "Success") {
                if(res.data.role === "staff") {
                    navigate('/staff-dashboard');
                } else {
                    navigate('/student-queue');
                }
            } else {
                alert(res.data.message);
            }
        })
        .catch(err => {
            console.log(err);
            alert("Check if Server is running!");
        });
    }

    return (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', backgroundColor: '#f0f2f5' }}>
            <form onSubmit={handleSubmit} style={{ border: '1px solid #ccc', padding: '30px', borderRadius: '10px', backgroundColor: 'white', boxShadow: '0 4px 8px rgba(0,0,0,0.1)' }}>
                <h2 style={{ textAlign: 'center' }}>Queue System Login</h2>
                <div style={{ marginBottom: '15px' }}>
                    <label>Username:</label><br/>
                    <input type="text" style={{ width: '100%', padding: '8px' }} onChange={e => setValues({...values, username: e.target.value})} required />
                </div>
                <div style={{ marginBottom: '15px' }}>
                    <label>Password:</label><br/>
                    <input type="password" style={{ width: '100%', padding: '8px' }} onChange={e => setValues({...values, password: e.target.value})} required />
                </div>
                <button type="submit" style={{ width: '100%', padding: '10px', backgroundColor: '#007bff', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer' }}>Login</button>
            </form>
        </div>
    );
}

export default Login;