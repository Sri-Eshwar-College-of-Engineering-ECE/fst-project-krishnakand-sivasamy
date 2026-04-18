import React, { useState } from 'react';
import axios from 'axios';

function StaffDashboard() {
    const [queueData, setQueueData] = useState({
        name: '',
        description: '',
        classSection: 'A', // Default section
    });

    const handleCreate = (e) => {
        e.preventDefault();
        axios.post('http://localhost:5000/api/create-queue', queueData)
            .then(res => {
                alert("Queue Created Successfully!");
            })
            .catch(err => console.log(err));
    };

    return (
        <div style={{ padding: '20px' }}>
            <h1>Faculty Dashboard</h1>
            <div style={{ border: '1px solid #ccc', padding: '15px', width: '400px' }}>
                <h3>Assign New Test/Queue</h3>
                <form onSubmit={handleCreate}>
                    <label>Select Section:</label><br/>
                    <select onChange={e => setQueueData({...queueData, classSection: e.target.value})}>
                        <option value="A">Section A</option>
                        <option value="B">Section B</option>
                        <option value="C">Section C</option>
                    </select>
                    <br/><br/>
                    
                    <label>Exam/Topic Name:</label><br/>
                    <input type="text" placeholder="e.g. Midterm 1" 
                        onChange={e => setQueueData({...queueData, name: e.target.value})} required />
                    <br/><br/>

                    <label>Description:</label><br/>
                    <textarea placeholder="Rules or instructions..." 
                        onChange={e => setQueueData({...queueData, description: e.target.value})} />
                    <br/><br/>

                    <button type="submit">Create Queue</button>
                </form>
            </div>
        </div>
    );
}

export default StaffDashboard;