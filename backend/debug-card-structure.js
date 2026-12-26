const axios = require('axios');

async function debugCardStructure() {
  try {
    console.log('📡 Fetching timetable data...\n');
    
    const response = await axios.post(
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

    const tables = response.data?.r?.dbiAccessorRes?.tables;
    
    if (!Array.isArray(tables)) {
      console.error('❌ Invalid response');
      return;
    }

    // Get tables
    const cardsTable = tables.find(t => t.id === 'cards');
    const lessonsTable = tables.find(t => t.id === 'lessons');
    
    console.log('📋 Sample Card Structure:');
    console.log(JSON.stringify(cardsTable.data_rows[0], null, 2));
    
    console.log('\n\n📋 Sample Lesson Structure:');
    const lesson = lessonsTable.data_rows.find(l => l.id === cardsTable.data_rows[0].lessonid);
    console.log(JSON.stringify(lesson, null, 2));
    
    // Check if cards have classroomids directly
    const cardWithClassroom = cardsTable.data_rows.find(c => c.classroomids);
    if (cardWithClassroom) {
      console.log('\n\n📋 Card with classroomids:');
      console.log(JSON.stringify(cardWithClassroom, null, 2));
    } else {
      console.log('\n\n⚠️ No cards have classroomids property');
    }
    
    // Show all properties of a card
    console.log('\n\n📊 Card properties:');
    console.log(Object.keys(cardsTable.data_rows[0]));
    
    // Show all properties of a lesson
    console.log('\n📊 Lesson properties:');
    console.log(Object.keys(lesson));

  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

debugCardStructure();
