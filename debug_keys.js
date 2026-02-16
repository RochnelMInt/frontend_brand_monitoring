
async function debugKeys() {
  const baseUrl = 'http://localhost:5000';
  try {
    const res = await fetch(`${baseUrl}/api/analytics/dashboard?days=7`);
    const json = await res.json();
    console.log('Result Success:', json.success);
    if (json.data) {
      console.log('Keys in data:', Object.keys(json.data));
      if (json.data.kpis) {
        console.log('Keys in kpis:', Object.keys(json.data.kpis));
      }
      if (json.data.timeline && json.data.timeline.length > 0) {
        console.log('First timeline item:', json.data.timeline[0]);
      } else {
        console.log('Timeline is empty or missing!');
      }
      if (json.data.distribution && json.data.distribution.length > 0) {
        console.log('First distribution item:', json.data.distribution[0]);
      } else {
        console.log('Distribution is empty or missing!');
      }
    } else {
      console.log('Data property missing in response!');
      console.log('Full response keys:', Object.keys(json));
    }
  } catch (e) {
    console.error(e);
  }
}
debugKeys();
