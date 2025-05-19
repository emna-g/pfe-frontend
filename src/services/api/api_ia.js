import React, { useState } from 'react';
import axios from 'axios';

const SimpleAITest = () => {
  const [question, setQuestion] = useState('');
  const [response, setResponse] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const callGroqAPI = async () => {
    if (!question.trim()) {
      setError('Veuillez entrer une question');
      return;
    }

    setLoading(true);
    setError(null);
    setResponse('');

    try {
      const res = await axios.post(
        'https://api.groq.com/openai/v1/chat/completions',
        {
          model: 'gemma2-9b-it',
          messages: [{ role: 'user', content: question }],
          temperature: 0.7,
          max_tokens: 1000,
        },
        {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${process.env.REACT_APP_GROQ_API_KEY || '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'}`,
          },
        }
      );
      
      if (res.data?.choices?.[0]?.message?.content) {
        setResponse(res.data.choices[0].message.content);
      } else {
        setError('Réponse inattendue de l\'API');
      }
    } catch (error) {
      let errorMessage = 'Erreur lors de l\'appel à l\'API';
      if (error.response) {
        errorMessage += `: ${error.response.status} - ${error.response.data?.error?.message || 'Pas de détail'}`;
      } else if (error.request) {
        errorMessage += ': Pas de réponse du serveur';
      } else {
        errorMessage += `: ${error.message}`;
      }
      setError(errorMessage);
      console.error('Erreur détaillée:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: '20px', maxWidth: '600px', margin: '0 auto' }}>
      <h2>Test d'API Groq</h2>
      <div style={{ marginBottom: '10px' }}>
        <input
          type="text"
          placeholder="Votre question..."
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          style={{ padding: '8px', width: '70%', marginRight: '10px' }}
          disabled={loading}
          onKeyPress={(e) => e.key === 'Enter' && callGroqAPI()}
        />
        <button 
          onClick={callGroqAPI} 
          disabled={loading || !question.trim()}
          style={{ padding: '8px 15px' }}
        >
          {loading ? 'Chargement...' : 'Envoyer'}
        </button>
      </div>
      
      {error && <div style={{ color: 'red', margin: '10px 0' }}>Erreur: {error}</div>}
      
      {response && (
        <div style={{ 
          marginTop: '20px', 
          padding: '15px', 
          
          borderRadius: '5px' 
        }}>
          <h3>Réponse:</h3>
          <p>{response}</p>
        </div>
      )}
    </div>
  );
};

export default SimpleAITest;