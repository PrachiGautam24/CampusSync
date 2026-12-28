import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, Modal, ActivityIndicator, RefreshControl, Alert } from 'react-native';
import { useState, useEffect } from 'react';
import Svg, { Path, Rect, Circle } from 'react-native-svg';
import { Calendar } from 'react-native-calendars';
import { useBookings } from '../BookingContext';
import { roomAPI, bookingAPI, timetableAPI } from '../services/api';

// Helper function to format date for display
const formatDateForDisplay = (dateString) => {
  const date = new Date(dateString);
  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  
  const dayName = dayNames[date.getDay()];
  const day = date.getDate();
  const month = monthNames[date.getMonth()];
  
  return `${dayName}, ${day} ${month}`;
};

// Helper function to get today's date in YYYY-MM-DD format
const getTodayDate = () => {
  const today = new Date();
  return today.toISOString().split('T')[0];
};

// Helper function to generate disabled weekend dates for the next 3 months
const getDisabledWeekendDates = () => {
  const disabledDates = {};
  const today = new Date();
  
  // Generate disabled dates for the next 90 days
  for (let i = 0; i < 90; i++) {
    const date = new Date(today);
    date.setDate(today.getDate() + i);
    const dayOfWeek = date.getDay();
    
    // If Saturday (6) or Sunday (0)
    if (dayOfWeek === 0 || dayOfWeek === 6) {
      const dateString = date.toISOString().split('T')[0];
      disabledDates[dateString] = {
        disabled: true,
        disableTouchEvent: true,
        textColor: '#D1D5DB'
      };
    }
  }
  
  return disabledDates;
};

// Building block options for picker - A to Q
const blocks = [
  'All Blocks',
  'Block A',
  'Block B',
  'Block C',
  'Block D',
  'Block E',
  'Block F',
  'Block G',
  'Block H',
  'Block I',
  'Block J',
  'Block K',
  'Block L',
  'Block M',
  'Block N',
  'Block O',
  'Block P',
  'Block Q',
];

export default function RoomFinderScreen({ navigation }) {
  const [activeTab, setActiveTab] = useState('find'); // 'find' or 'bookings'
  const [bookingTab, setBookingTab] = useState('upcoming'); // 'upcoming' or 'past'
  const [selectedDate, setSelectedDate] = useState(getTodayDate()); // Store date as YYYY-MM-DD
  const [date, setDate] = useState(formatDateForDisplay(getTodayDate())); // Display format
  const [time, setTime] = useState(''); // Will be set after periods load
  const [times, setTimes] = useState([]); // Dynamic period timings from EduPage
  const [block, setBlock] = useState('All Blocks');
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [showBlockPicker, setShowBlockPicker] = useState(false);
  const [loadingPeriods, setLoadingPeriods] = useState(true);
  
  // Backend integration
  const [upcomingBookings, setUpcomingBookings] = useState([]);
  const [pastBookings, setPastBookings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [searching, setSearching] = useState(false);

  const { getUpcomingBookings, getPastBookings } = useBookings();

  // Fetch periods from EduPage on mount
  useEffect(() => {
    fetchPeriods();
  }, []);

  const fetchPeriods = async () => {
    try {
      setLoadingPeriods(true);
      const response = await timetableAPI.getPeriods();
      
      if (response.success && response.periods && response.periods.length > 0) {
        const periodTimes = response.periods.map(p => p.displayTime);
        setTimes(periodTimes);
        // Set default to Period 2 (usually second period)
        setTime(periodTimes[1] || periodTimes[0]);
        console.log(`✅ Loaded ${periodTimes.length} period timings from EduPage`);
      } else {
        // Fallback to hardcoded periods if API fails
        console.warn('⚠️ Using fallback period timings');
        useFallbackPeriods();
      }
    } catch (error) {
      console.error('Failed to fetch periods:', error);
      // Fallback to hardcoded periods
      useFallbackPeriods();
    } finally {
      setLoadingPeriods(false);
    }
  };

  const useFallbackPeriods = () => {
    const fallbackTimes = [
      '08:10 AM – 09:00 AM', // Period 1
      '09:00 AM – 09:50 AM', // Period 2
      '09:50 AM – 10:40 AM', // Period 3
      '10:40 AM – 11:30 AM', // Period 4
      '11:30 AM – 12:20 PM', // Lunch
      '12:20 PM – 1:10 PM',  // Period 6
      '1:10 PM – 2:00 PM',   // Period 7
      '2:00 PM – 2:50 PM',   // Period 8
      '2:50 PM – 3:40 PM',   // Period 9
      '3:40 PM – 4:30 PM',   // Period 10
    ];
    setTimes(fallbackTimes);
    setTime(fallbackTimes[1]); // Default to Period 2
  };

  useEffect(() => {
    if (activeTab === 'bookings') {
      fetchBookings();
    }
  }, [activeTab]);

  const fetchBookings = async () => {
    setLoading(true);
    try {
      const [upcomingRes, pastRes] = await Promise.all([
        bookingAPI.getUpcoming(),
        bookingAPI.getPast()
      ]);
      
      if (upcomingRes.success) {
        setUpcomingBookings(upcomingRes.bookings);
      }
      if (pastRes.success) {
        setPastBookings(pastRes.bookings);
      }
    } catch (error) {
      console.error('Failed to fetch bookings:', error);
      // Fallback to context data
      setUpcomingBookings(getUpcomingBookings());
      setPastBookings(getPastBookings());
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchBookings();
    setRefreshing(false);
  };

  const handleSearch = async () => {
    setSearching(true);
    try {
      const blockValue = block === 'All Blocks' ? undefined : block.split(' ')[1];
      console.log('=== SEARCH PARAMS ===');
      console.log('Selected Date (YYYY-MM-DD):', selectedDate);
      console.log('Display Date:', date);
      console.log('Block:', block, '→ Block Value:', blockValue);
      console.log('Time:', time);
      
      const response = await roomAPI.getRooms({
        block: blockValue,
        date: selectedDate, // Use YYYY-MM-DD format
        time
      });
      
      console.log('=== API RESPONSE ===');
      console.log('Success:', response.success);
      console.log('Rooms Count:', response.count);
      console.log('First 3 rooms:', response.rooms?.slice(0, 3).map(r => r.roomNumber));
      
      if (response.success) {
        navigation.navigate('AvailableRooms', {
          date, // Display format for UI
          selectedDate, // YYYY-MM-DD format for API calls
          time,
          block,
          rooms: response.rooms
        });
      }
    } catch (error) {
      Alert.alert('Search Failed', error.message || 'Could not search for rooms');
    } finally {
      setSearching(false);
    }
  };

  const handleCancelBooking = async (bookingId) => {
    Alert.alert(
      'Cancel Booking?',
      'Are you sure you want to cancel this booking? This action cannot be undone.',
      [
        { 
          text: 'No, Keep it', 
          style: 'cancel' 
        },
        {
          text: 'Yes, Cancel',
          style: 'destructive',
          onPress: async () => {
            try {
              console.log('Cancelling booking:', bookingId);
              const response = await bookingAPI.cancelBooking(bookingId);
              console.log('Cancel response:', response);
              
              if (response.success) {
                Alert.alert(
                  '✓ Booking Cancelled',
                  'Your booking has been successfully cancelled.',
                  [{ text: 'OK' }]
                );
                await fetchBookings(); // Refresh list
              } else {
                Alert.alert('Error', response.message || 'Failed to cancel booking');
              }
            } catch (error) {
              console.error('Cancel booking error:', error);
              Alert.alert(
                'Error',
                error.message || 'Failed to cancel booking. Please try again.'
              );
            }
          }
        }
      ]
    );
  };

  const bookings = bookingTab === 'upcoming' ? upcomingBookings : pastBookings;

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Room Finder</Text>
      </View>

      {/* Tabs */}
      <View style={styles.tabsContainer}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'find' && styles.tabActive]}
          onPress={() => setActiveTab('find')}
        >
          <Text style={[styles.tabText, activeTab === 'find' && styles.tabTextActive]}>
            Find Room
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'bookings' && styles.tabActive]}
          onPress={() => setActiveTab('bookings')}
        >
          <Text style={[styles.tabText, activeTab === 'bookings' && styles.tabTextActive]}>
            My Bookings
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} style={styles.content}>
        {activeTab === 'find' ? (
          // Find Room Tab
          <View style={styles.findRoomContainer}>
            {/* Date Field */}
            <Text style={styles.label}>Date</Text>
            <TouchableOpacity style={styles.inputContainer} onPress={() => setShowDatePicker(true)}>
              <Text style={styles.inputText}>{date}</Text>
              <Svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                <Rect x="3" y="4" width="14" height="13" rx="2" stroke="#9CA3AF" strokeWidth="1.5" fill="none"/>
                <Path d="M3 8H17" stroke="#9CA3AF" strokeWidth="1.5"/>
                <Path d="M7 2V6" stroke="#9CA3AF" strokeWidth="1.5" strokeLinecap="round"/>
                <Path d="M13 2V6" stroke="#9CA3AF" strokeWidth="1.5" strokeLinecap="round"/>
              </Svg>
            </TouchableOpacity>

            {/* Time Field */}
            <Text style={styles.label}>Time</Text>
            <TouchableOpacity 
              style={[styles.inputContainer, loadingPeriods && styles.inputContainerDisabled]} 
              onPress={() => !loadingPeriods && setShowTimePicker(true)}
              disabled={loadingPeriods}
            >
              {loadingPeriods ? (
                <>
                  <ActivityIndicator size="small" color="#9CA3AF" />
                  <Text style={[styles.inputText, { color: '#9CA3AF', marginLeft: 8 }]}>Loading periods...</Text>
                </>
              ) : (
                <>
                  <Text style={styles.inputText}>{time}</Text>
                  <Svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                    <Circle cx="10" cy="10" r="7" stroke="#9CA3AF" strokeWidth="1.5" fill="none"/>
                    <Path d="M10 6V10L13 13" stroke="#9CA3AF" strokeWidth="1.5" strokeLinecap="round"/>
                  </Svg>
                </>
              )}
            </TouchableOpacity>

            {/* Building / Block Field */}
            <Text style={styles.label}>Building / Block</Text>
            <TouchableOpacity style={styles.inputContainer} onPress={() => setShowBlockPicker(true)}>
              <Text style={styles.inputText}>{block}</Text>
              <Svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                <Path d="M5 7L10 10L15 7M5 7L10 4L15 7M5 7V13L10 16M15 7V13L10 16M10 10V16" stroke="#9CA3AF" strokeWidth="1.5" fill="none"/>
              </Svg>
            </TouchableOpacity>

            {/* Search Button */}
            <TouchableOpacity 
              style={[styles.searchButton, (searching || loadingPeriods) && styles.searchButtonDisabled]} 
              onPress={handleSearch}
              disabled={searching || loadingPeriods}
            >
              {searching ? (
                <ActivityIndicator color="white" />
              ) : (
                <Text style={styles.searchButtonText}>Search</Text>
              )}
            </TouchableOpacity>
          </View>
        ) : (
          // My Bookings Tab
          <View style={styles.bookingsContainer}>
            {/* Upcoming/Past Tabs */}
            <View style={styles.bookingStatusTabs}>
              <TouchableOpacity 
                style={bookingTab === 'upcoming' ? styles.bookingStatusTabActive : styles.bookingStatusTab}
                onPress={() => setBookingTab('upcoming')}
              >
                <Text style={bookingTab === 'upcoming' ? styles.bookingStatusTabTextActive : styles.bookingStatusTabText}>
                  Upcoming
                </Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={bookingTab === 'past' ? styles.bookingStatusTabActive : styles.bookingStatusTab}
                onPress={() => setBookingTab('past')}
              >
                <Text style={bookingTab === 'past' ? styles.bookingStatusTabTextActive : styles.bookingStatusTabText}>
                  Past
                </Text>
              </TouchableOpacity>
            </View>

            {loading ? (
              <View style={{ alignItems: 'center', marginTop: 50 }}>
                <ActivityIndicator size="large" color="#5B4FED" />
              </View>
            ) : (
              <ScrollView
                showsVerticalScrollIndicator={false}
                refreshControl={
                  <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#5B4FED']} />
                }
              >

            {/* Bookings List */}
            {(bookingTab === 'upcoming' ? upcomingBookings : pastBookings).length === 0 ? (
              <View style={{ alignItems: 'center', marginTop: 50 }}>
                <Text style={{ fontSize: 16, color: '#999' }}>
                  {bookingTab === 'upcoming' ? 'No upcoming bookings' : 'No past bookings'}
                </Text>
              </View>
            ) : (
              (bookingTab === 'upcoming' ? upcomingBookings : pastBookings).map((booking) => (
                <TouchableOpacity 
                  key={booking._id} 
                  style={styles.bookingCard}
                  onPress={() => {
                    // Navigate to room details
                    navigation.navigate('RoomDetails', { 
                      roomId: booking.room?._id || booking.room,
                      room: booking.room 
                    });
                  }}
                >
                  <View style={[styles.bookingIcon, { backgroundColor: '#E0F2FE' }]}>
                    <Svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                      <Rect x="4" y="6" width="16" height="14" rx="2" stroke="#0EA5E9" strokeWidth="2" fill="none"/>
                      <Path d="M8 2V6" stroke="#0EA5E9" strokeWidth="2" strokeLinecap="round"/>
                      <Path d="M16 2V6" stroke="#0EA5E9" strokeWidth="2" strokeLinecap="round"/>
                      <Path d="M4 10H20" stroke="#0EA5E9" strokeWidth="2"/>
                    </Svg>
                  </View>
                  <View style={styles.bookingInfo}>
                    <Text style={styles.bookingRoom}>
                      {booking.room?.roomNumber || 'Room ' + booking.room}
                    </Text>
                    <Text style={styles.bookingDetails}>
                      {new Date(booking.date).toLocaleDateString()} · {booking.timeSlot?.start || booking.timeSlot}-{booking.timeSlot?.end || ''}
                    </Text>
                    <Text style={styles.bookingPurpose}>{booking.purpose}</Text>
                    <View style={[styles.statusBadge, { 
                      backgroundColor: booking.status === 'confirmed' || booking.status === 'Confirmed' ? '#10B98120' : 
                                     booking.status === 'cancelled' || booking.status === 'Cancelled' ? '#EF444420' : '#F59E0B20'
                    }]}>
                      <Text style={[styles.statusText, { 
                        color: booking.status === 'confirmed' || booking.status === 'Confirmed' ? '#10B981' : 
                               booking.status === 'cancelled' || booking.status === 'Cancelled' ? '#EF4444' : '#F59E0B'
                      }]}>
                        {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
                      </Text>
                    </View>
                  </View>
                  {bookingTab === 'upcoming' && (booking.status === 'confirmed' || booking.status === 'Confirmed' || booking.status === 'pending') && (
                    <TouchableOpacity 
                      onPress={(e) => {
                        e.stopPropagation();
                        handleCancelBooking(booking._id);
                      }}
                      style={styles.cancelButton}
                    >
                      <Text style={{ color: '#EF4444', fontSize: 13, fontWeight: '600' }}>Cancel</Text>
                    </TouchableOpacity>
                  )}
                </TouchableOpacity>
              ))
            )}
            </ScrollView>
            )}
          </View>
        )}
      </ScrollView>

      {/* Bottom Navigation */}
      <View style={styles.bottomNav}>
        <TouchableOpacity 
          style={styles.navItem}
          onPress={() => navigation.navigate('Dashboard')}
        >
          <Svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <Path d="M3 9L12 2L21 9V20C21 20.5304 20.7893 21.0391 20.4142 21.4142C20.0391 21.7893 19.5304 22 19 22H5C4.46957 22 3.96086 21.7893 3.58579 21.4142C3.21071 21.0391 3 20.5304 3 20V9Z" stroke="#9CA3AF" strokeWidth="2" fill="none"/>
          </Svg>
          <Text style={styles.navText}>Home</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.navItem}>
          <Svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <Path d="M12 2L2 7L12 12L22 7L12 2Z" stroke="#5B4FED" strokeWidth="2" fill="none"/>
            <Path d="M2 17L12 22L22 17" stroke="#5B4FED" strokeWidth="2" fill="none"/>
            <Path d="M2 12L12 17L22 12" stroke="#5B4FED" strokeWidth="2" fill="none"/>
          </Svg>
          <Text style={[styles.navText, styles.navTextActive]}>Rooms</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.navItem}
          onPress={() => navigation.navigate('ActivityLookup')}
        >
          <Svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <Rect x="3" y="3" width="7" height="7" rx="1" stroke="#9CA3AF" strokeWidth="2" fill="none"/>
            <Rect x="14" y="3" width="7" height="7" rx="1" stroke="#9CA3AF" strokeWidth="2" fill="none"/>
            <Rect x="3" y="14" width="7" height="7" rx="1" stroke="#9CA3AF" strokeWidth="2" fill="none"/>
            <Rect x="14" y="14" width="7" height="7" rx="1" stroke="#9CA3AF" strokeWidth="2" fill="none"/>
          </Svg>
          <Text style={styles.navText}>Activities</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.navItem}
          onPress={() => navigation.navigate('Profile')}
        >
          <Svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <Circle cx="12" cy="8" r="4" stroke="#9CA3AF" strokeWidth="2" fill="none"/>
            <Path d="M4 20C4 16.6863 6.68629 14 10 14H14C17.3137 14 20 16.6863 20 20" stroke="#9CA3AF" strokeWidth="2"/>
          </Svg>
          <Text style={styles.navText}>Profile</Text>
        </TouchableOpacity>
      </View>

      {/* Date Picker Modal - Full Calendar */}
      <Modal visible={showDatePicker} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.calendarModalContent}>
            <Text style={styles.modalTitle}>Select Date</Text>
            <Calendar
              current={selectedDate}
              onDayPress={(day) => {
                // Check if the selected day is a weekend
                const selectedDayOfWeek = new Date(day.dateString).getDay();
                if (selectedDayOfWeek === 0 || selectedDayOfWeek === 6) {
                  Alert.alert('Weekend Not Available', 'Saturday and Sunday are holidays. Please select a weekday (Monday-Friday).');
                  return;
                }
                
                setSelectedDate(day.dateString);
                setDate(formatDateForDisplay(day.dateString));
                setShowDatePicker(false);
              }}
              markedDates={{
                [selectedDate]: { selected: true, selectedColor: '#0EA5E9' },
                // Mark weekends as disabled
                ...getDisabledWeekendDates()
              }}
              disableAllTouchEventsForDisabledDays={true}
              theme={{
                backgroundColor: '#ffffff',
                calendarBackground: '#ffffff',
                textSectionTitleColor: '#6B7280',
                selectedDayBackgroundColor: '#0EA5E9',
                selectedDayTextColor: '#ffffff',
                todayTextColor: '#0EA5E9',
                dayTextColor: '#1F2937',
                textDisabledColor: '#D1D5DB',
                dotColor: '#0EA5E9',
                selectedDotColor: '#ffffff',
                arrowColor: '#0EA5E9',
                monthTextColor: '#1F2937',
                indicatorColor: '#0EA5E9',
                textDayFontFamily: 'System',
                textMonthFontFamily: 'System',
                textDayHeaderFontFamily: 'System',
                textDayFontSize: 16,
                textMonthFontSize: 18,
                textDayHeaderFontSize: 14
              }}
              enableSwipeMonths={true}
              hideExtraDays={false}
              firstDay={1}
            />
            <TouchableOpacity 
              style={styles.modalCloseButton} 
              onPress={() => setShowDatePicker(false)}
            >
              <Text style={styles.modalCloseButtonText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Time Picker Modal */}
      <Modal visible={showTimePicker} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Select Time</Text>
            {times.map((t) => (
              <TouchableOpacity
                key={t}
                style={styles.modalOption}
                onPress={() => {
                  setTime(t);
                  setShowTimePicker(false);
                }}
              >
                <Text style={[styles.modalOptionText, time === t && styles.modalOptionTextSelected]}>
                  {t}
                </Text>
              </TouchableOpacity>
            ))}
            <TouchableOpacity style={styles.modalCloseButton} onPress={() => setShowTimePicker(false)}>
              <Text style={styles.modalCloseButtonText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Block Picker Modal */}
      <Modal visible={showBlockPicker} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Select Block</Text>
            <ScrollView style={styles.modalScrollView}>
              {blocks.map((b) => (
                <TouchableOpacity
                  key={b}
                  style={styles.modalOption}
                  onPress={() => {
                    setBlock(b);
                    setShowBlockPicker(false);
                  }}
                >
                  <Text style={[styles.modalOptionText, block === b && styles.modalOptionTextSelected]}>
                    {b}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
            <TouchableOpacity style={styles.modalCloseButton} onPress={() => setShowBlockPicker(false)}>
              <Text style={styles.modalCloseButtonText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAFAFA',
  },
  header: {
    paddingTop: 50,
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1F2937',
    fontFamily: 'Inter_700Bold',
  },
  tabsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    marginBottom: 24,
    gap: 8,
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: 8,
    backgroundColor: 'transparent',
  },
  tabActive: {
    backgroundColor: '#F3F4F6',
    borderBottomWidth: 3,
    borderBottomColor: '#5B4FED',
  },
  tabText: {
    fontSize: 15,
    color: '#9CA3AF',
    fontFamily: 'Inter_500Medium',
  },
  tabTextActive: {
    color: '#5B4FED',
    fontFamily: 'Inter_600SemiBold',
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  findRoomContainer: {
    paddingBottom: 24,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6B7280',
    marginBottom: 8,
    fontFamily: 'Inter_600SemiBold',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  inputContainerDisabled: {
    backgroundColor: '#F9FAFB',
    opacity: 0.7,
  },
  inputText: {
    fontSize: 16,
    color: '#1F2937',
    fontFamily: 'Inter_400Regular',
  },
  searchButton: {
    backgroundColor: '#5B4FED',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 12,
  },
  searchButtonDisabled: {
    backgroundColor: '#A8A3F0',
    opacity: 0.7,
  },
  searchButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
    fontFamily: 'Inter_600SemiBold',
  },
  bookingsContainer: {
    paddingBottom: 24,
  },
  bookingStatusTabs: {
    flexDirection: 'row',
    marginBottom: 20,
    gap: 8,
  },
  bookingStatusTab: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: 8,
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  bookingStatusTabActive: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: 8,
    backgroundColor: '#5B4FED',
  },
  bookingStatusTabText: {
    fontSize: 15,
    color: '#6B7280',
    fontFamily: 'Inter_500Medium',
  },
  bookingStatusTabTextActive: {
    fontSize: 15,
    color: 'white',
    fontFamily: 'Inter_600SemiBold',
  },
  bookingCard: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  bookingIcon: {
    width: 56,
    height: 56,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  bookingInfo: {
    flex: 1,
  },
  bookingRoom: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 4,
    fontFamily: 'Inter_600SemiBold',
  },
  bookingDetails: {
    fontSize: 13,
    color: '#9CA3AF',
    marginBottom: 4,
    fontFamily: 'Inter_400Regular',
  },
  bookingPurpose: {
    fontSize: 13,
    color: '#6B7280',
    marginBottom: 8,
    fontFamily: 'Inter_400Regular',
  },
  statusBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
    fontFamily: 'Inter_600SemiBold',
  },
  bookingArrow: {
    fontSize: 24,
    color: '#D1D5DB',
  },
  cancelButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    backgroundColor: '#FEE2E2',
    marginLeft: 8,
  },
  bottomNav: {
    flexDirection: 'row',
    backgroundColor: 'white',
    paddingVertical: 12,
    paddingBottom: 20,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
  },
  navItem: {
    flex: 1,
    alignItems: 'center',
  },
  navText: {
    fontSize: 11,
    color: '#9CA3AF',
    marginTop: 4,
    fontFamily: 'Inter_500Medium',
  },
  navTextActive: {
    color: '#5B4FED',
    fontFamily: 'Inter_600SemiBold',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: 'white',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    maxHeight: '70%',
  },
  modalScrollView: {
    maxHeight: 400,
  },
  calendarModalContent: {
    backgroundColor: 'white',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    maxHeight: '80%',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 20,
    fontFamily: 'Inter_700Bold',
  },
  modalOption: {
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  modalOptionText: {
    fontSize: 16,
    color: '#6B7280',
    fontFamily: 'Inter_400Regular',
  },
  modalOptionTextSelected: {
    color: '#5B4FED',
    fontFamily: 'Inter_600SemiBold',
  },
  modalCloseButton: {
    marginTop: 12,
    paddingVertical: 16,
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
    borderRadius: 12,
  },
  modalCloseButtonText: {
    fontSize: 16,
    color: '#6B7280',
    fontFamily: 'Inter_600SemiBold',
  },
});
