const axios = require('axios');

/**
 * EduPage Integration Service - PUBLIC TIMETABLE
 * Fetches MRU timetable #18 from public EduPage API (no authentication required)
 */

const EDUPAGE_BASE_URL = 'https://mru.edupage.org';
const TIMETABLE_NUMBER = '18';

// Correct day mapping verified against EduPage structure
const DAY_MAPPING = {
  "00001": 0,  // Monday
  "01000": 1,  // Tuesday
  "00100": 2,  // Wednesday
  "00010": 3,  // Thursday
  "10000": 4   // Friday
};

const DAY_NAMES = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];

/**
 * Decode day bitmask to day index (0-4)
 * Example: "00100" = 2 (Wednesday), "01000" = 1 (Tuesday)
 */
function decodeDays(dayBits) {
  if (!dayBits || dayBits.length !== 5) {
    return [];
  }
  
  const dayIndex = DAY_MAPPING[dayBits];
  if (dayIndex !== undefined) {
    return [dayIndex];
  }
  
  return [];
}

/**
 * Get EduPage day index from JavaScript Date
 * JavaScript: Sunday=0, Monday=1, ... Saturday=6
 * EduPage: Monday=0, Tuesday=1, ... Friday=4
 */
function getEduPageDayIndex(date = new Date()) {
  const day = date.getDay();
  
  // Weekend - no classes
  if (day === 0 || day === 6) {
    return null;
  }
  
  // Convert: Monday(1) -> 0, Tuesday(2) -> 1, etc.
  return day - 1;
}

/**
 * Helper to extract table rows by table name
 */
function getTableRows(tables, tableName) {
  if (!Array.isArray(tables)) {
    return [];
  }
  
  const table = tables.find(t => t.id === tableName);
  return table?.data_rows || [];
}

/**
 * Convert data_rows array to lookup map by ID
 */
function rowsToMap(rows) {
  const map = {};
  if (!Array.isArray(rows)) return map;
  
  rows.forEach(row => {
    if (row && row.id) {
      map[row.id] = row;
    }
  });
  
  return map;
}

/**
 * Fetch timetable data from EduPage PUBLIC API (no authentication)
 */
async function fetchTimetableData() {
  try {
    console.log('📡 Fetching timetable #18 from EduPage...');
    
    const endpoint = `${EDUPAGE_BASE_URL}/timetable/server/regulartt.js?__func=regularttGetData`;
    
    const response = await axios.post(endpoint, {
      __args: [null, TIMETABLE_NUMBER],
      __gsh: '00000000'
    }, {
      headers: {
        'Content-Type': 'application/json',
        'X-Requested-With': 'XMLHttpRequest'
      },
      timeout: 20000
    });

    const tables = response.data?.r?.dbiAccessorRes?.tables;
    
    if (!Array.isArray(tables)) {
      console.error('❌ Invalid EduPage timetable response');
      throw new Error('Unable to retrieve the official EduPage timetable.');
    }
    
    console.log('✅ Successfully fetched timetable data');
    return tables;

  } catch (error) {
    console.error('❌ Error fetching EduPage data:', error.message);
    throw new Error('Unable to retrieve the official EduPage timetable.');
  }
}

/**
 * Transform EduPage tables to app's Room format with actual schedules
 */
async function transformToAppFormat(tables, targetDate = new Date()) {
  try {
    if (!Array.isArray(tables)) {
      console.log('⚠️ No EduPage tables to transform');
      return [];
    }

    // Extract all tables
    const cardsRows = getTableRows(tables, 'cards');
    const lessonsRows = getTableRows(tables, 'lessons');
    const classroomsRows = getTableRows(tables, 'classrooms');
    const subjectsRows = getTableRows(tables, 'subjects');
    const teachersRows = getTableRows(tables, 'teachers');
    const classesRows = getTableRows(tables, 'classes');
    const periodsRows = getTableRows(tables, 'periods');
    
    // Convert to lookup maps
    const lessons = rowsToMap(lessonsRows);
    const classrooms = rowsToMap(classroomsRows);
    const subjects = rowsToMap(subjectsRows);
    const teachers = rowsToMap(teachersRows);
    const classes = rowsToMap(classesRows);
    const periods = rowsToMap(periodsRows);
    
    console.log(`📊 Processing: ${classroomsRows.length} classrooms, ${cardsRows.length} cards`);
    
    // Get today's day index
    const todayDayIndex = getEduPageDayIndex(targetDate);
    
    if (todayDayIndex === null) {
      console.log('⚠️ Weekend - no classes scheduled');
      // Return all rooms as available
      return classroomsRows.map(room => ({
        roomNumber: room.short || room.name,
        block: extractBlock(room.short || room.name),
        type: inferRoomType(room.short || room.name),
        capacity: 60,
        isAvailable: true,
        upcomingClasses: []
      }));
    }
    
    console.log(`📅 Today: ${DAY_NAMES[todayDayIndex]} (day index: ${todayDayIndex})`);

    // Build room schedule map
    const roomSchedules = {};
    
    // Initialize all classrooms
    classroomsRows.forEach(classroom => {
      const roomName = classroom.short || classroom.name;
      roomSchedules[roomName] = {
        roomNumber: roomName,
        roomId: classroom.id,
        block: extractBlock(roomName),
        type: inferRoomType(roomName),
        capacity: 60,
        upcomingClasses: []
      };
    });
    
    // Process each card to build schedules
    cardsRows.forEach(card => {
      // Decode which days this card applies to
      const cardDays = decodeDays(card.days);
      
      // Check if today is included
      if (!cardDays.includes(todayDayIndex)) {
        return;
      }
      
      // Get the lesson
      const lesson = lessons[card.lessonid];
      if (!lesson) return;
      
      // Get classroom IDs from CARD (not lesson)
      const classroomIds = card.classroomids || [];
      if (classroomIds.length === 0) return;
      
      // Get period info
      const period = periods[card.period];
      if (!period) return;
      
      // Handle multi-period lessons
      const duration = card.durationperiods || 1;
      const startPeriod = parseInt(card.period);
      const endPeriod = startPeriod + duration - 1;
      const endPeriodData = periods[String(endPeriod)];
      
      // Get subject, teacher, class info
      const subject = subjects[lesson.subjectid];
      const teacher = lesson.teacherids && lesson.teacherids[0] ? teachers[lesson.teacherids[0]] : null;
      const classInfo = lesson.classids && lesson.classids[0] ? classes[lesson.classids[0]] : null;
      
      // Add to each classroom
      classroomIds.forEach(classroomId => {
        const classroom = classrooms[classroomId];
        if (!classroom) return;
        
        const roomName = classroom.short || classroom.name;
        
        if (roomSchedules[roomName]) {
          roomSchedules[roomName].upcomingClasses.push({
            subject: subject ? (subject.short || subject.name) : 'Unknown',
            time: `${period.starttime} - ${endPeriodData ? endPeriodData.endtime : period.endtime}`,
            teacher: teacher ? (teacher.short || teacher.firstname + ' ' + teacher.lastname) : 'Unknown',
            className: classInfo ? (classInfo.short || classInfo.name) : 'Unknown',
            startTime: period.starttime,
            endTime: endPeriodData ? endPeriodData.endtime : period.endtime,
            day: DAY_NAMES[todayDayIndex]
          });
        }
      });
    });
    
    // Convert to array and sort classes by time
    const appRooms = Object.values(roomSchedules).map(room => {
      room.upcomingClasses.sort((a, b) => {
        return (a.startTime || '').localeCompare(b.startTime || '');
      });
      
      room.isAvailable = !isCurrentlyBusy(room.upcomingClasses);
      
      return room;
    });
    
    console.log(`✅ Transformed ${appRooms.length} rooms with schedules`);
    console.log(`   - Rooms with classes: ${appRooms.filter(r => r.upcomingClasses.length > 0).length}`);
    console.log(`   - Available rooms: ${appRooms.filter(r => r.isAvailable).length}`);
    
    return appRooms;

  } catch (error) {
    console.error('❌ Transform error:', error.message);
    throw new Error('Unable to process timetable data.');
  }
}

/**
 * Extract block letter from room name (e.g., "HT03" -> "Block H")
 */
function extractBlock(roomName) {
  if (!roomName) return 'Unknown';
  const firstLetter = roomName.charAt(0).toUpperCase();
  if (firstLetter >= 'A' && firstLetter <= 'Z') {
    return `Block ${firstLetter}`;
  }
  return 'Unknown';
}

/**
 * Infer room type from name
 */
function inferRoomType(roomName) {
  const name = roomName.toUpperCase();
  
  if (name.includes('LAB')) return 'Lab';
  if (name.includes('LH') || name.includes('HALL')) return 'Lecture Hall';
  if (name.startsWith('K') && /\d/.test(name)) return 'Lab'; // K block = labs
  if (name.length >= 2 && name.match(/^[A-Z][A-Z]\d/)) {
    // Pattern like HT03, LF01
    const secondLetter = name.charAt(1);
    if (['08', '09', '10'].some(num => name.includes(num))) return 'Lab';
  }
  
  return 'Classroom';
}

/**
 * Check if room is currently busy
 */
function isCurrentlyBusy(classes) {
  const now = new Date();
  const currentTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  
  return classes.some(cls => {
    return cls.startTime <= currentTime && currentTime <= cls.endTime;
  });
}

/**
 * Get available rooms
 */
function getAvailableRooms(rooms) {
  return rooms.filter(room => !isCurrentlyBusy(room.upcomingClasses || []));
}

/**
 * Get next available time slot for a room
 */
function getNextAvailableSlot(room) {
  const now = new Date();
  const currentTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  
  if (!room.upcomingClasses || room.upcomingClasses.length === 0) {
    return 'Available now';
  }
  
  // Find next class that hasn't started
  const nextClass = room.upcomingClasses.find(cls => cls.startTime > currentTime);
  
  if (!nextClass) {
    return 'Available after today\'s classes';
  }
  
  // Find if there's a gap before next class
  const previousClass = room.upcomingClasses
    .filter(cls => cls.endTime <= nextClass.startTime)
    .sort((a, b) => b.endTime.localeCompare(a.endTime))[0];
  
  if (previousClass && previousClass.endTime <= currentTime) {
    return `Available until ${nextClass.startTime}`;
  }
  
  return `Available from ${nextClass.endTime || 'end of class'}`;
}

module.exports = {
  fetchTimetableData,
  transformToAppFormat,
  getAvailableRooms,
  getNextAvailableSlot,
  isCurrentlyBusy
};
