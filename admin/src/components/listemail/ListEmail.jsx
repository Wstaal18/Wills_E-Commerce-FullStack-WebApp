import React, { useEffect, useState } from 'react';
import './ListEmail.css';

export default function ListEmails() {
  
  const [allEmails, setAllEmails] = useState([]);

  // Fetching emails from the backend
  const fetchEmails = async () => {
    await fetch('http://localhost:4000/allemails')
      .then((res) => res.json())
      .then((data) => setAllEmails(data));
  };

  useEffect(() => {
    fetchEmails();
  }, []);

  const removeEmail = async (emailId) => {
    await fetch('http://localhost:4000/removeemail', {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ emailId: emailId }),
    });
    await fetchEmails(); // Refresh the list
  };

  return (
    <div className='list-emails'>
      <h1>All Subscribed Emails</h1>
      <div className="listemails-format-main">
        <p>Email</p>
        <p>Date Subscribed</p>
        <p>Remove</p>
      </div>
      <div className="listemails-allemails">
        <hr />
        {allEmails.map((email) => (
          <React.Fragment key={email._id}>
            <div className="listemails-format-main listemails-format">
              <p>{email.email}</p>
              <p>{new Date(email.date).toLocaleDateString()}</p>
              <i
                onClick={() => {
                  removeEmail(email._id);
                }}
                className="fa-solid fa-xmark listemails-remove-icon"
              />
            </div>
            <hr />
          </React.Fragment>
        ))}
      </div>
    </div>
  );
}
