import { useState, useEffect } from 'react';
import './App.css';

interface WeatherForecast {
  id: number;
  date: string;
  temperatureC: number;
  temperatureF: number;
  summary: string;
}

interface WeatherForecastDto {
  temperatureC: number;
  summary: string;
}

const API_URL = 'https://weather-api-max-e2gsbwcea5change.westeurope-01.azurewebsites.net/WeatherForecast';

function App() {
  const [forecasts, setForecasts] = useState<WeatherForecast[]>([]);
  const [dto, setDto] = useState<WeatherForecastDto>({ temperatureC: 20, summary: 'Warm' });
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const summaries = ["Freezing", "Bracing", "Chilly", "Cool", "Mild", "Warm", "Balmy", "Hot", "Sweltering", "Scorching"];

  const fetchDbForecasts = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`${API_URL}/WeatherForecasts`);
      if (!response.ok) throw new Error('Помилка при завантаженні з БД');
      const data = await response.json();
      setForecasts(data);
    } 
    catch (err: any) {
      setError(err.message);
    } 
    finally {
      setLoading(false);
    }
  };

  const fetchRandomForecasts = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`${API_URL}/Random`);
      if (!response.ok) throw new Error('Помилка при отриманні рандомних даних');
      const data = await response.json();
      setForecasts(data);
    } 
    catch (err: any) {
      setError(err.message);
    } 
    finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await fetch(`${API_URL}/Create`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(dto),
      });

      if (!response.ok) {
        const errText = await response.text();
        throw new Error(errText || 'Не вдалося створити запис');
      }

      fetchDbForecasts();
      alert('Прогноз успішно додано!');
    } 
    catch (err: any) {
      alert(`Помилка: ${err.message}`);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Ви впевнені, що хочете видалити цей запис?')) return;

    try {
      const response = await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
      if (!response.ok) throw new Error('Не вдалося видалити запис');
      
      setForecasts(forecasts.filter(f => f.id !== id));
    } 
    catch (err: any) {
      alert(`Помилка: ${err.message}`);
    }
  };

  useEffect(() => {
    fetchDbForecasts();
  }, []);

  return (
    <div className="app-container">
      <h1 className="title">Weather Forecast</h1>

      <div className="controls">
        <button className="btn btn-outline" onClick={fetchDbForecasts}>
          Завантажити з БД
        </button>
        <button className="btn btn-primary" onClick={fetchRandomForecasts}>
          Згенерувати 5 рандомних
        </button>
      </div>

      <form className="forecast-form" onSubmit={handleCreate}>
        <h2>Додати новий прогноз в БД</h2>
        
        <div className="form-group">
          <label>Температура (°C):</label>
          <input 
            type="number" 
            value={dto.temperatureC} 
            onChange={e => setDto({ ...dto, temperatureC: parseInt(e.target.value) || 0 })} 
          />
        </div>

        <div className="form-group">
          <label>Опис (Summary):</label>
          <select 
            value={dto.summary} 
            onChange={e => setDto({ ...dto, summary: e.target.value })}
          >
            {summaries.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>

        <button type="submit" className="btn btn-success">
          Зберегти в базу
        </button>
      </form>

      {loading && <p className="status-text">Завантаження даних...</p>}
      {error && <p className="status-text error-text">Помилка: {error}</p>}

      {!loading && !error && (
        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Дата</th>
                <th>Температура C / F</th>
                <th>Опис</th>
                <th>Дії</th>
              </tr>
            </thead>
            <tbody>
              {forecasts.length === 0 ? (
                <tr>
                  <td colSpan={5} className="empty-state">Немає даних для відображення</td>
                </tr>
              ) : (
                forecasts.map(f => (
                  <tr key={f.id || f.date}>
                    <td>{f.id || '—'}</td>
                    <td>{f.date}</td>
                    <td>
                      <span className="temp-c">{f.temperatureC}°C</span> / <span className="temp-f">{f.temperatureF}°F</span>
                    </td>
                    <td>{f.summary}</td>
                    <td>
                      {f.id ? (
                        <button className="btn btn-danger" onClick={() => handleDelete(f.id)}>
                          Видалити
                        </button>
                      ) : (
                        <span className="badge">Не в БД</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default App;