import http from 'http';

function get(url) {
  return new Promise((resolve, reject) => {
    http.get(url, (res) => {
      let data = '';
      res.on('data', (chunk) => { data += chunk; });
      res.on('end', () => {
        try {
          resolve(JSON.parse(data));
        } catch (e) {
          reject(e);
        }
      });
    }).on('error', reject);
  });
}

async function debug() {
  try {
    const dashboard = await get('http://localhost:5000/api/analytics/dashboard');
    console.log('--- DASHBOARD ---');
    console.log(JSON.stringify(dashboard.data, (key, value) => {
      if (Array.isArray(value)) return value.slice(0, 1);
      return value;
    }, 2));

    const brands = await get('http://localhost:5000/api/brands');
    console.log('--- BRANDS ---');
    console.log(JSON.stringify(brands.data.slice(0, 1), null, 2));

    const sectors = await get('http://localhost:5000/api/sectors');
    console.log('--- SECTORS ---');
    console.log(JSON.stringify(sectors.data, null, 2));
  } catch (e) {
    console.error(e);
  }
}

debug();
