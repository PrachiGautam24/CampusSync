const axios = require('axios');
const https = require('https');

async function testEduPageDirect() {
  try {
    console.log('Testing EduPage API directly...\n');
    
    const endpoint = 'https://mru.edupage.org/timetable/server/regulartt.js?__func=regularttGetData';
    
    console.log('Endpoint:', endpoint);
    console.log('POST data:', JSON.stringify({
      __args: [null, '-62'],
      __gsh: '00000000'
    }, null, 2));
    
    const response = await axios.post(endpoint, {
      __args: [null, '-62'],
      __gsh: '00000000'
    }, {
      headers: {
        'Content-Type': 'application/json',
        'X-Requested-With': 'XMLHttpRequest',
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
      },
      httpsAgent: new https.Agent({
        rejectUnauthorized: false
      }),
      timeout: 15000
    });

    console.log('\n✅ Response Status:', response.status);
    console.log('Response Headers:', JSON.stringify(response.headers, null, 2));
    console.log('\n📦 Response Data Structure:');
    console.log(JSON.stringify(response.data, null, 2).substring(0, 2000), '...\n');
    
    if (response.data && response.data.r && response.data.r.dbiAccessorRes) {
      const tables = response.data.r.dbiAccessorRes.tables[0];
      console.log('\n📊 Available tables:');
      Object.keys(tables).forEach(key => {
        const count = Object.keys(tables[key] || {}).length;
        console.log(`  - ${key}: ${count} items`);
      });
    } else {
      console.log('\n⚠️ Unexpected response structure');
      console.log('Full response:', JSON.stringify(response.data, null, 2));
    }

  } catch (error) {
    console.error('\n❌ Error:', error.message);
    if (error.response) {
      console.error('Response status:', error.response.status);
      console.error('Response data:', JSON.stringify(error.response.data, null, 2));
    }
  }
}

testEduPageDirect();
