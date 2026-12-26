const axios = require('axios');

async function testClassTimetable() {
  try {
    console.log('📡 Testing different timetable parameters...\n');
    
    // Test 1: Original (timetable 18, no class filter)
    console.log('Test 1: Timetable #18 (all classes)');
    let response = await axios.post(
      'https://mru.edupage.org/timetable/server/regulartt.js?__func=regularttGetData',
      {
        __args: [null, '18'],
        __gsh: '00000000'
      },
      {
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'XMLHttpRequest'
        },
        timeout: 20000
      }
    );
    
    let tables = response.data?.r?.dbiAccessorRes?.tables;
    let cardsTable = tables?.find(t => t.id === 'cards');
    let cardsWithRooms = cardsTable?.data_rows.filter(c => c.classroomids && c.classroomids.length > 0).length || 0;
    console.log(`  Cards: ${cardsTable?.data_rows.length}`);
    console.log(`  Cards with rooms: ${cardsWithRooms}\n`);
    
    // Test 2: Try with class -62 as first parameter
    console.log('Test 2: Class -62 as first arg');
    try {
      response = await axios.post(
        'https://mru.edupage.org/timetable/server/regulartt.js?__func=regularttGetData',
        {
          __args: ['-62', '18'],
          __gsh: '00000000'
        },
        {
          headers: {
            'Content-Type': 'application/json',
            'X-Requested-With': 'XMLHttpRequest'
          },
          timeout: 20000
        }
      );
      
      tables = response.data?.r?.dbiAccessorRes?.tables;
      cardsTable = tables?.find(t => t.id === 'cards');
      cardsWithRooms = cardsTable?.data_rows.filter(c => c.classroomids && c.classroomids.length > 0).length || 0;
      console.log(`  Cards: ${cardsTable?.data_rows.length}`);
      console.log(`  Cards with rooms: ${cardsWithRooms}\n`);
    } catch (e) {
      console.log(`  Error: ${e.message}\n`);
    }
    
    // Test 3: Check if maybe classrooms table itself shows room usage
    console.log('Test 3: Checking classrooms table structure');
    const classroomsTable = tables?.find(t => t.id === 'classrooms');
    console.log('  Sample classroom:');
    console.log(JSON.stringify(classroomsTable?.data_rows[0], null, 2));

  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

testClassTimetable();
