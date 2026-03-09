import { useState, useEffect } from 'react';
import api from '../api';
import PsyCard from '../components/PsyCard';
import SearchFilters from '../components/SearchFilters';

export default function PsychologistList() {
  const [psychologists, setPsychologists] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchPsychologists = async (filters = {}) => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      Object.entries(filters).forEach(([key, val]) => {
        if (val) params.set(key, val);
      });
      const res = await api.get(`/psychologists?${params}`);
      setPsychologists(res.data);
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchPsychologists();
  }, []);

  return (
    <div className="page">
      <h1>Trouver un psychologue</h1>
      <SearchFilters onFilter={fetchPsychologists} />
      {loading ? (
        <div className="loading">Chargement...</div>
      ) : psychologists.length === 0 ? (
        <div className="empty">Aucun psychologue trouvé avec ces critères.</div>
      ) : (
        <div className="psy-grid">
          {psychologists.map(psy => (
            <PsyCard key={psy.id} psy={psy} />
          ))}
        </div>
      )}
    </div>
  );
}
