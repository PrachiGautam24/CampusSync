const axios = require('axios');

async function debugCards() {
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
    const classroomsTable = tables.find(t => t.id === 'classrooms');
    const periodsTable = tables.find(t => t.id === 'periods');
    
    console.log(`📊 Found ${cardsTable?.data_rows.length} cards\n`);
    
    // Show first 10 cards
    console.log('Sample cards:');
    cardsTable.data_rows.slice(0, 10).forEach((card, index) => {
      const lesson = lessonsTable.data_rows.find(l => l.id === card.lessonid);
      const classroom = lesson?.classroomids?.[0] 
        ? classroomsTable.data_rows.find(c => c.id === lesson.classroomids[0])
        : null;
      const period = periodsTable.data_rows.find(p => p.id === card.period);
      
      console.log(`\nCard ${index + 1}:`);
      console.log(`  Days: "${card.days}" (length: ${card.days?.length})`);
      console.log(`  Weeks: "${card.weeks}"`);
      console.log(`  Period: ${card.period} (${period?.starttime}-${period?.endtime})`);
      console.log(`  Duration: ${card.durationperiods || 1} periods`);
      console.log(`  Lesson ID: ${card.lessonid}`);
      console.log(`  Classroom IDs: ${lesson?.classroomids?.join(', ') || 'none'}`);
      console.log(`  Classroom: ${classroom?.short || classroom?.name || 'none'}`);
    });
    
    // Analyze day patterns
    const dayPatterns = new Map();
    cardsTable.data_rows.forEach(card => {
      const days = card.days || '';
      dayPatterns.set(days, (dayPatterns.get(days) || 0) + 1);
    });
    
    console.log('\n\n📊 Day patterns found:');
    Array.from(dayPatterns.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 20)
      .forEach(([pattern, count]) => {
        console.log(`  "${pattern}" (length ${pattern.length}): ${count} cards`);
      });

  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

debugCards();
