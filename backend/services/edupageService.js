const axios = require('axios');
const cheerio = require('cheerio');

/**
 * EduPage Integration Service
 * Fetches live timetable data from Manav Rachna University EduPage
 */

const EDUPAGE_BASE_URL = 'https://mru.edupage.org';
const TIMETABLE_URL = `${EDUPAGE_BASE_URL}/timetable/view.php`;

/**
 * Fetch timetable data from EduPage
 * EduPage uses AJAX to load data, so we need to find the API endpoint
 */
async function fetchTimetableData(classId = '-62', num = '18') {
  try {
    console.log('📡 Fetching timetable from EduPage...');
    
    // Step 1: Try to get the data endpoint
    // EduPage typically has a JSON endpoint like /timetable/server/currenttt.js
    const dataEndpoints = [
      `${EDUPAGE_BASE_URL}/timetable/server/currenttt.js?__func=curentttGetData`,
      `${EDUPAGE_BASE_URL}/timetable/server/ttviewer.js?__func=getTTViewerData`,
      `${EDUPAGE_BASE_URL}/timetable/server/regulartt.js?__func=regularttGetData`
    ];

    // Try each endpoint
    for (const endpoint of dataEndpoints) {
      try {
        const response = await axios.post(endpoint, {
          __args: [null, classId],
          __gsh: '00000000'
        }, {
          headers: {
            'Content-Type': 'application/json',
            'X-Requested-With': 'XMLHttpRequest'
          }
        });

        if (response.data && response.data.r) {
          console.log('✅ Successfully fetched timetable data');
          return parseTimetableData(response.data.r);
        }
      } catch (err) {
        // Try next endpoint
        continue;
      }
    }

    // If API endpoints don't work, fall back to parsing the page
    console.log('⚠️ API endpoints not accessible, trying page parsing...');
    return await fetchViaBrowserSimulation(classId, num);

  } catch (error) {
    console.error('❌ Error fetching EduPage data:', error.message);
    throw error;
  }
}

/**
 * Parse EduPage timetable data structure
 */
function parseTimetableData(data) {
  const timetable = {
    rooms: [],
    classes: [],
    teachers: [],
    subjects: [],
    schedule: []
  };

  try {
    // EduPage data structure typically includes:
    // - cards: classroom/teacher/subject assignments
    // - rows: time periods
    // - days: day objects
    // - classes: class listings
    
    if (data.dbiAccessorRes) {
      const dbData = data.dbiAccessorRes;
      
      // Extract rooms
      if (dbData.classrooms) {
        timetable.rooms = Object.values(dbData.classrooms).map(room => ({
          id: room.id,
          name: room.short || room.name,
          fullName: room.name,
          capacity: room.capacity || 50,
          block: extractBlock(room.short || room.name)
        }));
      }

      // Extract teachers
      if (dbData.teachers) {
        timetable.teachers = Object.values(dbData.teachers).map(teacher => ({
          id: teacher.id,
          name: teacher.short || teacher.name,
          fullName: teacher.firstname + ' ' + teacher.lastname
        }));
      }

      // Extract subjects
      if (dbData.subjects) {
        timetable.subjects = Object.values(dbData.subjects).map(subject => ({
          id: subject.id,
          name: subject.short || subject.name,
          fullName: subject.name
        }));
      }

      // Extract schedule (lessons/cards)
      if (dbData.cards) {
        timetable.schedule = Object.values(dbData.cards).map(card => ({
          id: card.id,
          classId: card.classids?.[0],
          subjectId: card.subjectid,
          teacherId: card.teacherids?.[0],
          roomId: card.classroomids?.[0],
          period: card.period,
          day: card.days?.[0],
          duration: card.duration || 1
        }));
      }

      // Extract time periods
      if (dbData.periods) {
        timetable.periods = Object.values(dbData.periods).map(period => ({
          period: period.period,
          name: period.name,
          starttime: period.starttime,
          endtime: period.endtime
        }));
      }
    }

    return timetable;

  } catch (error) {
    console.error('❌ Error parsing timetable data:', error.message);
    throw error;
  }
}

/**
 * Extract block letter from room name (e.g., "A-101" -> "A")
 */
function extractBlock(roomName) {
  const match = roomName.match(/^([A-Z])-/);
  return match ? match[1] : 'Unknown';
}

/**
 * Alternative: Use Puppeteer to get data if API is restricted
 */
async function fetchViaBrowserSimulation(classId, num) {
  // This requires Puppeteer - only use if API endpoints fail
  console.log('⚠️ Browser simulation not implemented yet');
  console.log('💡 Returning sample data structure for now');
  
  // Return sample structure
  return {
    rooms: [],
    classes: [],
    teachers: [],
    subjects: [],
    schedule: [],
    periods: []
  };
}

/**
 * Transform EduPage data to your app's format
 */
function transformToAppFormat(edupageData, targetDate = new Date()) {
  const { rooms, schedule, periods, subjects, teachers } = edupageData;
  
  const appRooms = rooms.map(room => {
    // Find classes for this room today
    const dayOfWeek = targetDate.getDay(); // 0 = Sunday, 1 = Monday, etc.
    
    const todayClasses = schedule
      .filter(s => s.roomId === room.id && s.day === dayOfWeek)
      .map(s => {
        const period = periods.find(p => p.period === s.period);
        const subject = subjects.find(sub => sub.id === s.subjectId);
        const teacher = teachers.find(t => t.id === s.teacherId);
        
        return {
          subject: subject?.name || 'Unknown',
          time: period ? `${period.starttime} - ${period.endtime}` : 'Unknown',
          teacher: teacher?.name || 'Unknown',
          startTime: period?.starttime,
          endTime: period?.endtime
        };
      })
      .sort((a, b) => {
        // Sort by start time
        return (a.startTime || '').localeCompare(b.startTime || '');
      });

    return {
      roomNumber: room.name,
      block: room.block,
      type: inferRoomType(room.name),
      capacity: room.capacity,
      upcomingClasses: todayClasses,
      isAvailable: todayClasses.length === 0 || !isCurrentlyBusy(todayClasses)
    };
  });

  return appRooms;
}

/**
 * Infer room type from name
 */
function inferRoomType(roomName) {
  const name = roomName.toLowerCase();
  if (name.includes('lab')) return 'Lab';
  if (name.includes('hall')) return 'Seminar Hall';
  if (name.includes('conf')) return 'Conference Room';
  if (name.includes('lib')) return 'Library';
  return 'Classroom';
}

/**
 * Check if room is currently busy
 */
function isCurrentlyBusy(classes) {
  const now = new Date();
  const currentTime = now.getHours() * 60 + now.getMinutes();
  
  return classes.some(cls => {
    if (!cls.startTime || !cls.endTime) return false;
    
    const [startHour, startMin] = cls.startTime.split(':').map(Number);
    const [endHour, endMin] = cls.endTime.split(':').map(Number);
    
    const startMinutes = startHour * 60 + startMin;
    const endMinutes = endHour * 60 + endMin;
    
    return currentTime >= startMinutes && currentTime < endMinutes;
  });
}

/**
 * Get available rooms right now
 */
function getAvailableRooms(rooms) {
  const now = new Date();
  
  return rooms.filter(room => {
    if (!room.upcomingClasses || room.upcomingClasses.length === 0) {
      return true; // No classes scheduled
    }
    
    return !isCurrentlyBusy(room.upcomingClasses);
  });
}

/**
 * Get next available time slot for a room
 */
function getNextAvailableSlot(room) {
  if (!room.upcomingClasses || room.upcomingClasses.length === 0) {
    return 'Available now';
  }

  const now = new Date();
  const currentMinutes = now.getHours() * 60 + now.getMinutes();

  // Find next free slot
  const sortedClasses = room.upcomingClasses.sort((a, b) => 
    (a.startTime || '').localeCompare(b.startTime || '')
  );

  for (let i = 0; i < sortedClasses.length; i++) {
    const cls = sortedClasses[i];
    if (!cls.endTime) continue;

    const [endHour, endMin] = cls.endTime.split(':').map(Number);
    const endMinutes = endHour * 60 + endMin;

    if (endMinutes > currentMinutes) {
      // Check if there's a gap before next class
      if (i < sortedClasses.length - 1) {
        const nextClass = sortedClasses[i + 1];
        return `Available from ${cls.endTime} to ${nextClass.startTime}`;
      } else {
        return `Available after ${cls.endTime}`;
      }
    }
  }

  return 'Available now';
}

module.exports = {
  fetchTimetableData,
  transformToAppFormat,
  getAvailableRooms,
  getNextAvailableSlot,
  parseTimetableData
};
