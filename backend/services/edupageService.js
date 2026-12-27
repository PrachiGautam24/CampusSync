const axios = require('axios');

const EDUPAGE_BASE_URL = 'https://mru.edupage.org';
const TIMETABLE_NUMBER = '18';
const TIME_ZONE = 'Asia/Kolkata';

const DAY_MAPPING = {
  '00001': 0,
  '01000': 1,
  '00100': 2,
  '00010': 3,
  '10000': 4
};

const DAY_NAMES = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday'
];

function decodeDays(dayBits) {
  if (typeof dayBits !== 'string') return [];
  const dayIndex = DAY_MAPPING[dayBits];
  return dayIndex === undefined ? [] : [dayIndex];
}

function getEduPageDayIndex(date = new Date()) {
  const weekday = new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    timeZone: TIME_ZONE
  }).format(date);
  
  return DAY_NAMES.indexOf(weekday);
}

function getCurrentTime() {
  return new Intl.DateTimeFormat('en-GB', {
    timeZone: TIME_ZONE,
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23'
  }).format(new Date());
}

function getTableRows(tables, tableName) {
  if (!Array.isArray(tables)) return [];
  
  const table = tables.find(item => item.id === tableName);
  return table?.data_rows || [];
}

function rowsToMap(rows) {
  const result = {};
  
  for (const row of rows) {
    if (row?.id != null) {
      result[String(row.id)] = row;
    }
  }
  
  return result;
}

async function fetchTimetableData() {
  const endpoint =
    `${EDUPAGE_BASE_URL}/timetable/server/regulartt.js?__func=regularttGetData`;
  
  try {
    console.log('Fetching MRU EduPage timetable...');
    
    const response = await axios.post(
      endpoint,
      {
        __args: [null, TIMETABLE_NUMBER],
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
    
    if (!Array.isArray(tables) || tables.length === 0) {
      throw new Error('Invalid EduPage response structure');
    }
    
    const requiredTables = [
      'cards',
      'lessons',
      'classrooms',
      'periods'
    ];
    
    for (const name of requiredTables) {
      if (!tables.some(table => table.id === name)) {
        throw new Error(`Missing EduPage table: ${name}`);
      }
    }
    
    console.log('EduPage timetable fetched successfully');
    return tables;
   
  } catch (error) {
    console.error(
      'EduPage fetch failed:',
      error.response?.status || error.message
    );
    
    throw new Error(
      'Unable to retrieve the official EduPage timetable.'
    );
  }
}

async function getPeriods() {
  try {
    const tables = await fetchTimetableData();
    const periodRows = getTableRows(tables, 'periods');
    
    // Sort periods by period number
    const sortedPeriods = [...periodRows].sort(
      (a, b) => Number(a.period) - Number(b.period)
    );
    
    // Format periods for frontend consumption
    const formattedPeriods = sortedPeriods.map(period => ({
      period: period.period,
      name: period.name || `Period ${period.period}`,
      startTime: period.starttime,
      endTime: period.endtime,
      // Format for display (e.g., "08:10 AM – 09:00 AM")
      displayTime: formatPeriodTime(period.starttime, period.endtime)
    }));
    
    console.log(`Retrieved ${formattedPeriods.length} periods from EduPage`);
    return formattedPeriods;
    
  } catch (error) {
    console.error('Get periods error:', error);
    throw error;
  }
}

function formatPeriodTime(startTime24, endTime24) {
  // Convert 24-hour format to 12-hour with AM/PM
  const formatTime = (time24) => {
    const [hours, minutes] = time24.split(':').map(Number);
    const period = hours >= 12 ? 'PM' : 'AM';
    const hours12 = hours === 0 ? 12 : hours > 12 ? hours - 12 : hours;
    return `${hours12}:${minutes.toString().padStart(2, '0')} ${period}`;
  };
  
  return `${formatTime(startTime24)} – ${formatTime(endTime24)}`;
}

function extractBlock(roomName) {
  if (!roomName) return 'Unknown';
  
  const firstLetter = roomName.trim().charAt(0).toUpperCase();
  
  return /^[A-Z]$/.test(firstLetter)
    ? `Block ${firstLetter}`
    : 'Unknown';
}

function inferRoomType(roomName = '') {
  const name = roomName.toUpperCase();
  
  if (name.includes('LAB')) return 'Lab';
  if (name.includes('HALL') || name.startsWith('LH')) {
    return 'Lecture Hall';
  }
  
  // Avoid guessing room type from arbitrary room-number digits.
  return 'Classroom';
}

function getPeriodEnd(periodRows, startPeriod, duration) {
  const orderedPeriods = [...periodRows].sort(
    (a, b) => Number(a.period) - Number(b.period)
  );
  
  const startIndex = orderedPeriods.findIndex(
    p => String(p.period) === String(startPeriod)
  );
  
  if (startIndex === -1) return null;
  
  const endIndex = Math.min(
    startIndex + Math.max(1, duration) - 1,
    orderedPeriods.length - 1
  );
  
  return orderedPeriods[endIndex];
}

function getPersonName(person) {
  if (!person) return 'Unknown';
  
  return person.short ||
    person.name ||
    [person.firstname, person.lastname].filter(Boolean).join(' ') ||
    'Unknown';
}

async function transformToAppFormat(
  tables,
  targetDate = new Date()
) {
  if (!Array.isArray(tables)) {
    throw new Error('Invalid timetable tables');
  }
  
  const cards = getTableRows(tables, 'cards');
  const lessonRows = getTableRows(tables, 'lessons');
  const classroomRows = getTableRows(tables, 'classrooms');
  const subjectRows = getTableRows(tables, 'subjects');
  const teacherRows = getTableRows(tables, 'teachers');
  const classRows = getTableRows(tables, 'classes');
  const periodRows = getTableRows(tables, 'periods');
  
  const lessons = rowsToMap(lessonRows);
  const classrooms = rowsToMap(classroomRows);
  const subjects = rowsToMap(subjectRows);
  const teachers = rowsToMap(teacherRows);
  const classes = rowsToMap(classRows);
  const periods = rowsToMap(periodRows);
  
  const dayIndex = getEduPageDayIndex(targetDate);
  
  const roomSchedules = {};
  
  for (const classroom of classroomRows) {
    const roomName = classroom.short || classroom.name;
    
    if (!roomName) continue;
    
    roomSchedules[classroom.id] = {
      roomId: classroom.id,
      roomNumber: roomName,
      block: extractBlock(roomName),
      type: inferRoomType(roomName),
      capacity: 60,
      upcomingClasses: [],
      isAvailable: true
    };
  }
  
  if (dayIndex === -1) {
    return Object.values(roomSchedules);
  }
  
  for (const card of cards) {
    const cardDays = decodeDays(card.days);
    
    if (!cardDays.includes(dayIndex)) continue;
    
    const lesson = lessons[String(card.lessonid)];
    if (!lesson) continue;
    
    const roomIds = Array.isArray(card.classroomids)
      ? card.classroomids
      : [];
    
    // No assigned room means we cannot mark a room occupied.
    if (roomIds.length === 0) continue;
    
    const period = periods[String(card.period)];
    if (!period) continue;
    
    // Duration is stored on the lesson, not the card.
    const duration = Number(lesson.durationperiods || 1);
    
    const endPeriod = getPeriodEnd(
      periodRows,
      card.period,
      duration
    );
    
    const subject = subjects[String(lesson.subjectid)];
    
    const teacherId = lesson.teacherids?.[0];
    const teacher = teachers[String(teacherId)];
    
    const classId = lesson.classids?.[0];
    const classInfo = classes[String(classId)];
    
    for (const roomId of roomIds) {
      const room = roomSchedules[String(roomId)];
      if (!room) continue;
      
      const scheduleEntry = {
        lessonId: card.lessonid,
        subject: getPersonName(subject),
        teacher: getPersonName(teacher),
        className: getPersonName(classInfo),
        startTime: period.starttime,
        endTime: endPeriod?.endtime || period.endtime,
        time: `${period.starttime} - ${
          endPeriod?.endtime || period.endtime
        }`,
        period: card.period,
        day: DAY_NAMES[dayIndex],
        
        // Preserve this for future week-pattern handling.
        weekPattern: card.weeks ?? null
      };
      
      // Avoid duplicate schedule entries.
      const duplicate = room.upcomingClasses.some(
        existing =>
          existing.lessonId === scheduleEntry.lessonId &&
          existing.startTime === scheduleEntry.startTime &&
          existing.day === scheduleEntry.day
      );
      
      if (!duplicate) {
        room.upcomingClasses.push(scheduleEntry);
      }
    }
  }
  
  const result = Object.values(roomSchedules);
  
  for (const room of result) {
    room.upcomingClasses.sort((a, b) =>
      a.startTime.localeCompare(b.startTime)
    );
    
    room.isAvailable = !isCurrentlyBusy(room.upcomingClasses);
  }
  
  console.log(`Processed ${result.length} EduPage rooms`);
  console.log(
    `Rooms with scheduled classes: ${
      result.filter(r => r.upcomingClasses.length > 0).length
    }`
  );
  
  return result;
}

function isCurrentlyBusy(classes = [], date = new Date()) {
  const currentTime = getCurrentTime();
  
  return classes.some(cls =>
    cls.startTime <= currentTime &&
    currentTime < cls.endTime
  );
}

function getAvailableRooms(
  rooms,
  options = {}
) {
  const {
    startTime,
    endTime,
    date = new Date()
  } = options;
  
  return rooms.filter(room => {
    const classes = room.upcomingClasses || [];
    
    // Requested future time-slot availability.
    if (startTime && endTime) {
      return !classes.some(cls =>
        cls.startTime < endTime &&
        cls.endTime > startTime
      );
    }
    
    // Current availability.
    return !isCurrentlyBusy(classes, date);
  });
}

function getNextAvailableSlot(room) {
  const currentTime = getCurrentTime();
  
  const classes = [...(room.upcomingClasses || [])].sort(
    (a, b) => a.startTime.localeCompare(b.startTime)
  );
  
  const ongoingClass = classes.find(
    cls =>
      cls.startTime <= currentTime &&
      currentTime < cls.endTime
  );
  
  if (ongoingClass) {
    return `Available after ${ongoingClass.endTime}`;
  }
  
  const nextClass = classes.find(
    cls => cls.startTime > currentTime
  );
  
  if (!nextClass) {
    return 'No more scheduled classes today';
  }
  
  return `Available now until ${nextClass.startTime}`;
}

module.exports = {
  fetchTimetableData,
  transformToAppFormat,
  getAvailableRooms,
  getNextAvailableSlot,
  isCurrentlyBusy,
  decodeDays,
  getEduPageDayIndex,
  getPeriods
};
