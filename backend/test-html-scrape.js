const axios = require('axios');
const cheerio = require('cheerio');

async function testHTMLScraping() {
  try {
    console.log('Testing HTML scraping from public timetable...\n');
    
    // Try the specific class URL
    const url = 'https://mru.edupage.org/timetable/?num=18&class=-62';
    console.log('URL:', url);
    
    const response = await axios.get(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
      },
      timeout: 15000
    });

    console.log('✅ Response Status:', response.status);
    console.log('Content length:', response.data.length, 'bytes\n');
    
    // Look for data in script tags
    const scriptMatches = response.data.match(/var\s+\w+\s*=\s*{[\s\S]*?};/g);
    
    if (scriptMatches) {
      console.log(`Found ${scriptMatches.length} variable declarations\n`);
      
      // Look for timetable data
      const dataMatch = response.data.match(/var\s+dp\d+data\s*=\s*({[\s\S]*?});/);
      if (dataMatch) {
        console.log('📊 Found timetable data variable!');
        const dataStr = dataMatch[1].substring(0, 1000);
        console.log('First 1000 chars:', dataStr, '...\n');
      }
    }
    
    // Look for JSON data
    const jsonMatch = response.data.match(/<script[^>]*>[\s\S]*?(\{[\s\S]*?"classrooms"[\s\S]*?\})[\s\S]*?<\/script>/);
    if (jsonMatch) {
      console.log('📦 Found JSON structure with classrooms!');
      try {
        const json = JSON.parse(jsonMatch[1]);
        console.log('Keys:', Object.keys(json));
      } catch (e) {
        console.log('Could not parse JSON');
      }
    }
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

testHTMLScraping();
