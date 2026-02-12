import express from 'express';
import cors from 'cors';

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());

// Proxy endpoint for MarineTraffic API
app.get('/api/vessels', async (req, res) => {
  const apiKey = req.query.api_key || process.env.MARINE_TRAFFIC_API_KEY;

  if (!apiKey) {
    return res.status(400).json({ error: 'No API key provided. Set MARINE_TRAFFIC_API_KEY or pass api_key query param.' });
  }

  const { min_lat, max_lat, min_lon, max_lon } = req.query;

  if (!min_lat || !max_lat || !min_lon || !max_lon) {
    return res.status(400).json({ error: 'Bounding box parameters required: min_lat, max_lat, min_lon, max_lon' });
  }

  try {
    const url = new URL('https://services.marinetraffic.com/api/exportvessels/v:8');
    url.searchParams.set('api_key', apiKey);
    url.searchParams.set('msgtype', 'simple');
    url.searchParams.set('protocol', 'jsono');
    url.searchParams.set('MINLAT', min_lat);
    url.searchParams.set('MAXLAT', max_lat);
    url.searchParams.set('MINLON', min_lon);
    url.searchParams.set('MAXLON', max_lon);

    const response = await fetch(url.toString());
    const data = await response.json();
    res.json(data);
  } catch (error) {
    console.error('MarineTraffic API error:', error);
    res.status(502).json({ error: 'Failed to fetch from MarineTraffic API' });
  }
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.listen(PORT, () => {
  console.log(`Ship Finder proxy server running on http://localhost:${PORT}`);
});
