import { useState, useEffect } from 'react';
import api from '../api';

export default function SearchFilters({ onFilter }) {
  const [search, setSearch] = useState('');
  const [city, setCity] = useState('');
  const [specialty, setSpecialty] = useState('');
  const [sort, setSort] = useState('rating');
  const [cities, setCities] = useState([]);
  const [specialties, setSpecialties] = useState([]);

  useEffect(() => {
    api.get('/psychologists/cities').then(r => setCities(r.data)).catch(() => {});
    api.get('/psychologists/specialties').then(r => setSpecialties(r.data)).catch(() => {});
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    onFilter({ search, city, specialty, sort });
  };

  const handleReset = () => {
    setSearch('');
    setCity('');
    setSpecialty('');
    setSort('rating');
    onFilter({});
  };

  return (
    <form className="search-filters" onSubmit={handleSubmit}>
      <div className="filter-row">
        <input
          type="text"
          placeholder="Rechercher par nom, approche..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="filter-input"
        />
        <select value={city} onChange={e => setCity(e.target.value)} className="filter-select">
          <option value="">Toutes les villes</option>
          {cities.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
        <select value={specialty} onChange={e => setSpecialty(e.target.value)} className="filter-select">
          <option value="">Toutes les spécialités</option>
          {specialties.map(s => <option key={s} value={s}>{s}</option>)}
        </select>
        <select value={sort} onChange={e => setSort(e.target.value)} className="filter-select">
          <option value="rating">Mieux notés</option>
          <option value="price_asc">Prix croissant</option>
          <option value="price_desc">Prix décroissant</option>
        </select>
      </div>
      <div className="filter-actions">
        <button type="submit" className="btn btn-primary">Rechercher</button>
        <button type="button" onClick={handleReset} className="btn btn-outline">Réinitialiser</button>
      </div>
    </form>
  );
}
