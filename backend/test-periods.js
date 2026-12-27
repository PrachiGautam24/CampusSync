const edupageService = require('./services/edupageService');

async function testPeriods() {
  try {
    console.log('🧪 Testing getPeriods()...\n');
    
    const periods = await edupageService.getPeriods();
    
    console.log(`✅ Retrieved ${periods.length} periods from EduPage\n`);
    
    console.log('📅 Period Timings:');
    console.log('='.repeat(60));
    
    periods.forEach(period => {
      console.log(`Period ${period.period}: ${period.name}`);
      console.log(`  Time: ${period.displayTime}`);
      console.log(`  Raw: ${period.startTime} - ${period.endTime}`);
      console.log('');
    });
    
    console.log('✅ Test completed successfully!');
    
  } catch (error) {
    console.error('❌ Test failed:', error.message);
    console.error(error);
  }
}

testPeriods();
