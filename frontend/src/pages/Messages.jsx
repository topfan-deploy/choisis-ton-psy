import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, useSearchParams } from 'react-router-dom';
import api from '../api';

export default function Messages() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [conversations, setConversations] = useState([]);
  const [activeConv, setActiveConv] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    if (!user) {
      navigate('/connexion');
      return;
    }
    loadConversations();
  }, [user]);

  // Auto-create conversation if psychologist_id is in URL
  useEffect(() => {
    const psyId = searchParams.get('psy');
    if (psyId && user) {
      startConversation(psyId);
    }
  }, [searchParams, user]);

  const loadConversations = async () => {
    try {
      const res = await api.get('/messages/conversations');
      setConversations(res.data);
      if (res.data.length > 0 && !activeConv) {
        selectConversation(res.data[0]);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const startConversation = async (psychologistId) => {
    try {
      const res = await api.post('/messages/conversations', { psychologist_id: psychologistId });
      setActiveConv(res.data);
      loadConversations();
      loadMessages(res.data.id);
    } catch (err) {
      if (err.response?.data?.requires_payment) {
        alert('Vous devez d\'abord payer une consultation avec ce psychologue avant de pouvoir discuter. Rendez-vous sur son profil pour réserver et payer.');
        navigate(`/psychologue/${psychologistId}`);
      } else {
        console.error(err);
      }
    }
  };

  const selectConversation = async (conv) => {
    setActiveConv(conv);
    loadMessages(conv.id);
  };

  const loadMessages = async (convId) => {
    try {
      const res = await api.get(`/messages/conversations/${convId}/messages`);
      setMessages(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !activeConv) return;

    setSending(true);
    try {
      await api.post(`/messages/conversations/${activeConv.id}/messages`, {
        content: newMessage
      });
      setNewMessage('');
      loadMessages(activeConv.id);
      loadConversations();
    } catch (err) {
      alert(err.response?.data?.error || 'Erreur');
    } finally {
      setSending(false);
    }
  };

  // Auto-refresh messages every 5 seconds
  useEffect(() => {
    if (!activeConv) return;
    const interval = setInterval(() => loadMessages(activeConv.id), 5000);
    return () => clearInterval(interval);
  }, [activeConv]);

  if (loading) return <div className="loading">Chargement...</div>;

  return (
    <div className="messages-page">
      <div className="messages-sidebar">
        <h2>Conversations</h2>
        {conversations.length === 0 ? (
          <p className="empty-conv">Aucune conversation</p>
        ) : (
          <div className="conv-list">
            {conversations.map(conv => (
              <div
                key={conv.id}
                className={`conv-item ${activeConv?.id === conv.id ? 'active' : ''}`}
                onClick={() => selectConversation(conv)}
              >
                <div className="conv-avatar">
                  {conv.psychologist_name?.split(' ').map(n => n[0]).join('').slice(0, 2)}
                </div>
                <div className="conv-info">
                  <strong>{conv.psychologist_name}</strong>
                  <span className="conv-specialty">{conv.specialty}</span>
                  {conv.last_message && (
                    <p className="conv-last-msg">{conv.last_message}</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="messages-main">
        {activeConv ? (
          <>
            <div className="messages-header">
              <h3>{activeConv.psychologist_name}</h3>
              <span>{activeConv.specialty}</span>
            </div>
            <div className="messages-list">
              {messages.length === 0 ? (
                <p className="empty-messages">Commencez la conversation...</p>
              ) : (
                messages.map(msg => (
                  <div
                    key={msg.id}
                    className={`message ${msg.sender_id === user.id ? 'sent' : 'received'}`}
                  >
                    <div className="message-bubble">
                      <p>{msg.content}</p>
                      <span className="message-time">
                        {new Date(msg.created_at).toLocaleTimeString('fr-FR', {
                          hour: '2-digit', minute: '2-digit'
                        })}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
            <form className="message-input-form" onSubmit={sendMessage}>
              <input
                type="text"
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                placeholder="Tapez votre message..."
                disabled={sending}
              />
              <button type="submit" className="btn btn-primary" disabled={sending || !newMessage.trim()}>
                Envoyer
              </button>
            </form>
          </>
        ) : (
          <div className="no-conv-selected">
            <p>Sélectionnez une conversation ou démarrez-en une depuis le profil d'un psychologue.</p>
          </div>
        )}
      </div>
    </div>
  );
}
