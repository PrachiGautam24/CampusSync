const axios = require('axios');
const cheerio = require('cheerio');

async function testEduPageReal() {
  console.log('🧪 Testing Real EduPage Data Extraction\n');
  
  // Test 1: Try API endpoint with POST
  console.log('\n📡 Test 1: POST API endpoint');
  console.log('='.repeat(60));
  try {
    const response = await axios.post(
      'https://mru.edupage.org/timetable/server/currenttt.js?__func=curentttGetData',
      {
        __args: [null, "-62"],
        __gsh: "00000000"
      },
      {
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'XMLHttpRequest',
          'User-Agent': 'Mozilla/5.0'
        },
        httpsAgent: new (require('https').Agent)({
          rejectUnauthorized: false
        })
      }
    );
    
    console.log('✅ Status:', response.status);
    console.log('Response:', JSON.stringify(response.data, null, 2));
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
  
  // Test 2: Try viewing the page HTML for class list
  console.log('\n📡 Test 2: Check main timetable page');
  console.log('='.repeat(60));
  
  try {
    const response = await axios.get('https://mru.edupage.org/timetable/', {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
      },
      httpsAgent: new (require('https').Agent)({
        rejectUnauthorized: false
      })
    });
    
    const $ = cheerio.load(response.data);
    
    console.log('Page title:', $('title').text());
    
    // Look for class selector dropdown
    const classOptions = [];
    $('select option, .class-selector option').each((i, el) => {
      const value = $(el).attr('value');
      const text = $(el).text().trim();
      if (value && text) {
        classOptions.push({ value, text });
      }
    });
    
    if (classOptions.length > 0) {
      console.log('\n✅ Found class options:');
      classOptions.slice(0, 10).forEach(opt => {
        console.log(`  ${opt.value}: ${opt.text}`);
      });
    }
    
    // Look for any JavaScript data
    let foundData = false;
    $('script').each((i, script) => {
      const content = $(script).html() || '';
      
      // Look for various data patterns
      const patterns = [
        /gpDataSet\s*=\s*({[\s\S]*?});/,
        /ASC\.tt\s*=\s*({[\s\S]*?});/,
        /ttData\s*=\s*({[\s\S]*?});/,
        /classes\s*:\s*\[[\s\S]*?\]/,
      ];
      
      for (const pattern of patterns) {
        if (pattern.test(content)) {
          console.log('\n✅ Found data pattern:', pattern.toString());
          const match = content.match(pattern);
          if (match) {
            console.log('Sample:', match[0].substring(0, 200) + '...');
            foundData = true;
          }
        }
      }
    });
    
    if (!foundData) {
      console.log('\n⚠️ No embedded data found. Timetable likely loads via AJAX.');
      console.log('Checking for AJAX URLs in page...');
      
      $('script').each((i, script) => {
        const content = $(script).html() || '';
        const urlMatches = content.match(/['"]\/timetable\/[^'"]+['"]/g);
        if (urlMatches) {
          console.log('Found URLs:', urlMatches.slice(0, 5));
        }
      });
    }
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
  
  console.log('\n' + '='.repeat(60));
  console.log('📋 Next Steps:');
  console.log('1. Open https://mru.edupage.org/timetable in your browser');
  console.log('2. Open DevTools (F12) → Network tab');
  console.log('3. Select a class from dropdown');
  console.log('4. Look for AJAX requests that load timetable data');
  console.log('5. Copy the Request URL and Parameters');
  console.log('6. Send them to me!');
  console.log('='.repeat(60));
}

testEduPageReal();
