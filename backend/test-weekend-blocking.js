const axios = require('axios');

const API_URL = 'http://localhost:5000/api';

async function testWeekendBlocking() {
  console.log('🧪 Testing Weekend Blocking\n');
  
  // Test 1: Saturday
  console.log('Test 1: Searching for rooms on Saturday');
  console.log('='.repeat(60));
  try {
    const saturdayResponse = await axios.get(`${API_URL}/rooms`, {
      params: {
        date: '2026-12-26', // This is a Saturday
        time: '09:00 AM – 09:50 AM',
        block: undefined
      }
    });
    
    console.log('✅ Response received');
    console.log('Success:', saturdayResponse.data.success);
    console.log('Count:', saturdayResponse.data.count);
    console.log('Message:', saturdayResponse.data.message);
    console.log('Rooms:', saturdayResponse.data.rooms.length);
    
    if (saturdayResponse.data.count === 0 && saturdayResponse.data.message.includes('Saturday')) {
      console.log('✅ PASS: Saturday correctly returns 0 rooms\n');
    } else {
      console.log('❌ FAIL: Saturday should return 0 rooms\n');
    }
  } catch (error) {
    console.log('❌ FAIL:', error.message, '\n');
  }
  
  // Test 2: Sunday
  console.log('Test 2: Searching for rooms on Sunday');
  console.log('='.repeat(60));
  try {
    const sundayResponse = await axios.get(`${API_URL}/rooms`, {
      params: {
        date: '2026-12-27', // This is a Sunday
        time: '09:00 AM – 09:50 AM',
        block: undefined
      }
    });
    
    console.log('✅ Response received');
    console.log('Success:', sundayResponse.data.success);
    console.log('Count:', sundayResponse.data.count);
    console.log('Message:', sundayResponse.data.message);
    console.log('Rooms:', sundayResponse.data.rooms.length);
    
    if (sundayResponse.data.count === 0 && sundayResponse.data.message.includes('Sunday')) {
      console.log('✅ PASS: Sunday correctly returns 0 rooms\n');
    } else {
      console.log('❌ FAIL: Sunday should return 0 rooms\n');
    }
  } catch (error) {
    console.log('❌ FAIL:', error.message, '\n');
  }
  
  // Test 3: Weekday (should work normally)
  console.log('Test 3: Searching for rooms on Monday (weekday)');
  console.log('='.repeat(60));
  try {
    const mondayResponse = await axios.get(`${API_URL}/rooms`, {
      params: {
        date: '2026-12-28', // This is a Monday
        time: '09:00 AM – 09:50 AM',
        block: undefined
      }
    });
    
    console.log('✅ Response received');
    console.log('Success:', mondayResponse.data.success);
    console.log('Count:', mondayResponse.data.count);
    console.log('Message:', mondayResponse.data.message || 'No special message');
    console.log('Rooms:', mondayResponse.data.rooms.length);
    
    if (mondayResponse.data.count > 0) {
      console.log('✅ PASS: Monday correctly returns rooms\n');
    } else {
      console.log('⚠️  WARNING: Monday returned 0 rooms (might be expected if no rooms match filters)\n');
    }
  } catch (error) {
    console.log('❌ FAIL:', error.message, '\n');
  }
  
  console.log('🏁 Weekend blocking tests complete!');
}

testWeekendBlocking();
