/**
 * Test script to verify class-specific filtering works correctly
 * Run: node test-class-filtering.js
 */

const edupageService = require('./services/edupageService');

async function testClassFiltering() {
  console.log('🧪 Testing Class-Specific Filtering\n');
  console.log('=' .repeat(60));
  
  try {
    // 1. Generate sample timetable data
    console.log('\n📊 Step 1: Generating sample timetable...');
    const timetableData = await edupageService.fetchAllClassesTimetable();
    
    console.log(`✅ Generated:
    - ${timetableData.rooms.length} rooms
    - ${timetableData.schedule.length} scheduled classes
    - ${timetableData.classes.length} different classes
    - ${timetableData.subjects.length} subjects
    - ${timetableData.teachers.length} teachers`);
    
    // 2. Check if classes array has data
    console.log('\n📋 Step 2: Checking classes array...');
    if (timetableData.classes.length === 0) {
      console.error('❌ FAIL: Classes array is empty!');
      return;
    }
    
    console.log('✅ Classes found:');
    timetableData.classes.slice(0, 5).forEach(cls => {
      console.log(`   - ${cls.name} (${cls.fullName})`);
    });
    console.log(`   ... and ${timetableData.classes.length - 5} more`);
    
    // 3. Transform to app format
    console.log('\n🔄 Step 3: Transforming to app format...');
    const appRooms = edupageService.transformToAppFormat(timetableData);
    
    // 4. Check if upcomingClasses have className
    console.log('\n🔍 Step 4: Checking if classes have className...');
    
    let roomsWithClasses = 0;
    let totalClasses = 0;
    let classesWithClassName = 0;
    
    appRooms.forEach(room => {
      if (room.upcomingClasses.length > 0) {
        roomsWithClasses++;
        room.upcomingClasses.forEach(cls => {
          totalClasses++;
          if (cls.className && cls.className !== 'Unknown') {
            classesWithClassName++;
          }
        });
      }
    });
    
    console.log(`✅ Results:
    - ${roomsWithClasses} rooms have classes scheduled today
    - ${totalClasses} total classes
    - ${classesWithClassName} classes have className assigned
    - ${totalClasses - classesWithClassName} classes missing className`);
    
    if (classesWithClassName === 0) {
      console.error('\n❌ FAIL: No classes have className assigned!');
      return;
    }
    
    // 5. Show sample classes with className
    console.log('\n📝 Step 5: Sample classes with className:');
    
    let samplesShown = 0;
    for (const room of appRooms) {
      if (samplesShown >= 5) break;
      for (const cls of room.upcomingClasses) {
        if (cls.className && cls.className !== 'Unknown') {
          console.log(`   Room ${room.roomNumber}:
      Subject: ${cls.subject}
      Teacher: ${cls.teacher}
      Time: ${cls.time}
      Class: ${cls.className} ✅`);
          samplesShown++;
          if (samplesShown >= 5) break;
        }
      }
    }
    
    // 6. Test filtering by class (simulate user query)
    console.log('\n🎯 Step 6: Testing filter for "FSD 5" classes...');
    
    const userClass = 'FSD 5';
    const fsdClasses = [];
    
    appRooms.forEach(room => {
      room.upcomingClasses.forEach(cls => {
        if (cls.className && cls.className.includes(userClass)) {
          fsdClasses.push({
            subject: cls.subject,
            teacher: cls.teacher,
            time: cls.time,
            room: room.roomNumber,
            className: cls.className
          });
        }
      });
    });
    
    console.log(`✅ Found ${fsdClasses.length} classes for "${userClass}"`);
    
    if (fsdClasses.length > 0) {
      console.log('\n   Sample FSD 5 classes:');
      fsdClasses.slice(0, 3).forEach(cls => {
        console.log(`   - ${cls.time} | ${cls.subject} | ${cls.className} | Room ${cls.room}`);
      });
      if (fsdClasses.length > 3) {
        console.log(`   ... and ${fsdClasses.length - 3} more`);
      }
    }
    
    // 7. Test filtering for different classes
    console.log('\n🧮 Step 7: Testing filters for all class types...');
    
    const classTypes = ['FSD 5', 'CSE 5', 'AIML 5', 'CSTI 5', 'ECE 5'];
    classTypes.forEach(classType => {
      const count = appRooms.reduce((total, room) => {
        return total + room.upcomingClasses.filter(cls => 
          cls.className && cls.className.includes(classType)
        ).length;
      }, 0);
      console.log(`   ${classType}: ${count} classes`);
    });
    
    // Final verdict
    console.log('\n' + '='.repeat(60));
    if (classesWithClassName > 0 && fsdClasses.length > 0) {
      console.log('✅ ✅ ✅ ALL TESTS PASSED! ✅ ✅ ✅');
      console.log('\nClass-specific filtering is working correctly!');
      console.log('You can now:');
      console.log('1. Sync timetable via API: POST /api/timetable/sync');
      console.log('2. Get your classes via: GET /api/timetable/my-classes');
      console.log('3. Dashboard will show YOUR classes count only');
    } else {
      console.log('❌ TESTS FAILED!');
      console.log('Issues found - check implementation');
    }
    console.log('='.repeat(60));
    
  } catch (error) {
    console.error('\n❌ Error during test:', error.message);
    console.error(error.stack);
  }
}

// Run test
testClassFiltering();
