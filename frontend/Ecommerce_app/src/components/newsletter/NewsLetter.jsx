import React, { useState } from 'react';
import './NewsLetter.css';

export default function NewsLetter() {
  const [email, setEmail] = useState('');

  const handleSubscribe = async () => {
    if (!email) {
      alert("Please enter a valid email address.");
      return;
    }

    try {
      const response = await fetch('http://localhost:4000/newsletter', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email }),
      });
      const data = await response.json();

      if (data.success) {
        alert("Subscribed successfully!");
        setEmail('');
      } else {
        alert(data.errors || "Failed to subscribe.");
      }
    } catch (error) {
      console.error("Error subscribing to newsletter:", error);
      alert("An error occurred while subscribing. Please try again.");
    }
  };

  return (
    <div className='newsletter'>
      <h1>Get Exclusive Offers Directly To Your Inbox</h1>
      <p>Subscribe to our newsletter and stay updated</p>
      <div>
        <input 
          type="email" 
          placeholder='Your Email ID' 
          value={email} 
          onChange={(e) => setEmail(e.target.value)} 
        />
        <button onClick={handleSubscribe}>Subscribe</button>
      </div>
    </div>
  );
}
