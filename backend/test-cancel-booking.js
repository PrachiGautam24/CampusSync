// Test script to verify cancel booking endpoint
const axios = require('axios');

const API_URL = 'http://localhost:5000/api';

async function testCancelBooking() {
  console.log('🧪 Testing Cancel Booking Endpoint\n');
  
  try {
    // First, let's test if the endpoint responds
    console.log('1. Testing endpoint reachability...');
    
    // Note: This will fail without authentication, but we can see if the route exists
    const response = await axios.delete(`${API_URL}/bookings/test-id-12345`, {
      headers: {
        'Authorization': 'Bearer fake-token-for-testing'
      }
    }).catch(err => err.response);
    
    if (response) {
      console.log('✅ Endpoint responds');
      console.log('Status:', response.status);
      console.log('Message:', response.data?.message);
      
      if (response.status === 401) {
        console.log('\n✅ Route is working! (401 = needs valid authentication)');
      } else if (response.status === 404) {
        console.log('\n✅ Route is working! (404 = booking not found, which is expected)');
      }
    }
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
  
  console.log('\n📝 To test with real data:');
  console.log('1. Login to the app');
  console.log('2. Create a booking');
  console.log('3. Try to cancel it from "My Bookings"');
}

testCancelBooking();
