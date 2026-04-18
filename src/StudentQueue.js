import React, { useState, useEffect } from 'react';
import axios from 'axios';

function StudentQueue() {
    const [queues, setQueues] = useState([]);

    // Fetch active queues when the student logs in
    useEffect(() => {
        axios.get('http://localhost:5000/api/get-queues')
            .then(res => setQueues(res.data))
            .catch(err => console.log(err));
    }, []);

    const joinQueue = (queueId) => {
        // This generates a random token for the demo
        const tokenNum = Math.floor(Math.random() * 100) + 1;
        alert(`Success! You joined the queue. Your Token Number is: ${tokenNum}`);
    };

    return (
        <div style={{ padding: '40px', fontFamily: 'Arial' }}>
            <h2 style={{ color: '#2c3e50' }}>Available Services</h2>
            <hr />
            {queues.length === 0 ? (
                <p>No active service counters at the moment. Please check back later.</p>
            ) : (
                <div style={{ display: 'grid', gap: '20px' }}>
                    {queues.map(q => (
                        <div key={q.id} style={{ 
                            border: '1px solid #ddd', 
                            padding: '20px', 
                            borderRadius: '8px',
                            boxShadow: '2px 2px 10px rgba(0,0,0,0.1)'
                        }}>
                            <h3>{q.name}</h3>
                            <p style={{ color: '#666' }}>{q.description}</p>
                            <button 
                                onClick={() => joinQueue(q.id)}
                                style={{ 
                                    backgroundColor: '#27ae60', 
                                    color: 'white', 
                                    padding: '10px 20px', 
                                    border: 'none', 
                                    borderRadius: '5px',
                                    cursor: 'pointer'
                                }}
                            >
                                Get Token
                            </button>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

export default StudentQueue;