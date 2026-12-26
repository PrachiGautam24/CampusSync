const axios = require('axios');

async function debugCardsWithRooms() {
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
    const subjectsTable = tables.find(t => t.id === 'subjects');
    const classesTable = tables.find(t => t.id === 'classes');
    
    console.log(`📊 Total cards: ${cardsTable?.data_rows.length}\n`);
    
    // Find cards with classrooms
    const cardsWithRooms = [];
    cardsTable.data_rows.forEach(card => {
      const lesson = lessonsTable.data_rows.find(l => l.id === card.lessonid);
      if (lesson && lesson.classroomids && lesson.classroomids.length > 0) {
        cardsWithRooms.push({ card, lesson });
      }
    });
    
    console.log(`✅ Cards with classrooms: ${cardsWithRooms.length}\n`);
    
    // Show first 10
    console.log('Sample cards with classrooms:');
    cardsWithRooms.slice(0, 10).forEach(({card, lesson}, index) => {
      const classroom = classroomsTable.data_rows.find(c => c.id === lesson.classroomids[0]);
      const period = periodsTable.data_rows.find(p => p.id === card.period);
      const subject = subjectsTable.data_rows.find(s => s.id === lesson.subjectid);
      const classInfo = lesson.classids?.[0] 
        ? classesTable.data_rows.find(c => c.id === lesson.classids[0])
        : null;
      
      console.log(`\nCard ${index + 1}:`);
      console.log(`  Days: "${card.days}" -> ${decodeDayName(card.days)}`);
      console.log(`  Time: ${period?.starttime}-${period?.endtime}`);
      console.log(`  Room: ${classroom?.short || classroom?.name}`);
      console.log(`  Subject: ${subject?.short || subject?.name}`);
      console.log(`  Class: ${classInfo?.short || classInfo?.name}`);
    });
    
    // Count by day
    console.log('\n\n📊 Cards with classrooms by day:');
    const byDay = {
      '00001': 0, // Monday
      '01000': 0, // Tuesday
      '00100': 0, // Wednesday
      '00010': 0, // Thursday
      '10000': 0  // Friday
    };
    
    cardsWithRooms.forEach(({card}) => {
      if (byDay[card.days] !== undefined) {
        byDay[card.days]++;
      }
    });
    
    console.log(`  Monday ("00001"): ${byDay['00001']} cards`);
    console.log(`  Tuesday ("01000"): ${byDay['01000']} cards`);
    console.log(`  Wednesday ("00100"): ${byDay['00100']} cards`);
    console.log(`  Thursday ("00010"): ${byDay['00010']} cards`);
    console.log(`  Friday ("10000"): ${byDay['10000']} cards`);

  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

function decodeDayName(dayBits) {
  const mapping = {
    "00001": "Monday",
    "01000": "Tuesday",
    "00100": "Wednesday",
    "00010": "Thursday",
    "10000": "Friday"
  };
  return mapping[dayBits] || "Unknown";
}

debugCardsWithRooms();
