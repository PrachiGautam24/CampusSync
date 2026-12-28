import { View, Text, TouchableOpacity, StyleSheet, ScrollView, ActivityIndicator, RefreshControl, Linking } from 'react-native';
import { useState, useEffect } from 'react';
import Svg, { Path, Circle, Rect } from 'react-native-svg';
import { timetableAPI } from '../services/api';

export default function TodayClassesScreen({ navigation }) {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [classes, setClasses] = useState([]);
  const [day, setDay] = useState('');
  const [date, setDate] = useState('');
  const [userClass, setUserClass] = useState('');

  useEffect(() => {
    fetchTodayClasses();
  }, []);

  const fetchTodayClasses = async () => {
    try {
      setLoading(true);
      const response = await timetableAPI.getMyClasses();
      
      if (response.success) {
        setClasses(response.classes || []);
        setDay(response.day || '');
        setDate(response.date || '');
        setUserClass(response.userClass || '');
      }
    } catch (error) {
      console.error('Error fetching today classes:', error);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchTodayClasses();
    setRefreshing(false);
  };

  const openEdupageTimetable = () => {
    // Open MRU EduPage timetable
    const url = 'https://mru.edupage.org/timetable/view.php?num=18&class=-62';
    Linking.openURL(url).catch(err => {
      console.error('Failed to open URL:', err);
    });
  };

  const getTimeIcon = (time) => {
    // Extract hour from time string (e.g., "08:10 - 09:00")
    const hour = parseInt(time.split(':')[0]);
    
    if (hour < 12) {
      return 'morning'; // 🌅
    } else if (hour < 17) {
      return 'afternoon'; // ☀️
    } else {
      return 'evening'; // 🌙
    }
  };

  const getCurrentPeriod = () => {
    const now = new Date();
    const currentTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    
    for (let i = 0; i < classes.length; i++) {
      const cls = classes[i];
      const [start, end] = cls.time.split(' - ');
      
      if (currentTime >= start && currentTime <= end) {
        return i; // Current class index
      }
    }
    return -1;
  };

  const currentClassIndex = getCurrentPeriod();

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity 
          onPress={() => navigation.goBack()}
          style={styles.backButton}
        >
          <Svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <Path d="M19 12H5M5 12L12 19M5 12L12 5" stroke="#5B4FED" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </Svg>
        </TouchableOpacity>
        <View style={styles.headerTitleContainer}>
          <Text style={styles.headerTitle}>Today's Classes</Text>
          <Text style={styles.headerSubtitle}>{day} • {date}</Text>
        </View>
        <View style={{ width: 24 }} />
      </View>

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#5B4FED" />
          <Text style={styles.loadingText}>Loading your schedule...</Text>
        </View>
      ) : (
        <ScrollView
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#5B4FED']} />
          }
        >
          {/* Class Info Card */}
          {userClass && (
            <View style={styles.classInfoCard}>
              <View style={styles.classInfoIcon}>
                <Svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                  <Path d="M12 2L2 7L12 12L22 7L12 2Z" stroke="#5B4FED" strokeWidth="2" fill="none"/>
                  <Path d="M2 17L12 22L22 17" stroke="#5B4FED" strokeWidth="2" fill="none"/>
                  <Path d="M2 12L12 17L22 12" stroke="#5B4FED" strokeWidth="2" fill="none"/>
                </Svg>
              </View>
              <View style={styles.classInfoText}>
                <Text style={styles.classInfoLabel}>Your Class</Text>
                <Text style={styles.classInfoValue}>{userClass}</Text>
              </View>
              <View style={styles.classCountBadge}>
                <Text style={styles.classCountText}>{classes.length} {classes.length === 1 ? 'class' : 'classes'}</Text>
              </View>
            </View>
          )}

          {/* Classes List */}
          <View style={styles.classesContainer}>
            {classes.length === 0 ? (
              <View style={styles.emptyState}>
                <Svg width="80" height="80" viewBox="0 0 80 80" fill="none">
                  <Circle cx="40" cy="40" r="38" stroke="#E5E7EB" strokeWidth="4"/>
                  <Path d="M40 20V40L50 50" stroke="#9CA3AF" strokeWidth="4" strokeLinecap="round"/>
                </Svg>
                <Text style={styles.emptyStateTitle}>No Classes Today</Text>
                <Text style={styles.emptyStateText}>
                  {day === 'Saturday' || day === 'Sunday' 
                    ? 'Enjoy your weekend!' 
                    : 'Your schedule is free today'}
                </Text>
                <TouchableOpacity style={styles.edupageButton} onPress={openEdupageTimetable}>
                  <Text style={styles.edupageButtonText}>View Full Timetable on EduPage</Text>
                  <Svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                    <Path d="M6 4L10 8L6 12" stroke="#5B4FED" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </Svg>
                </TouchableOpacity>
              </View>
            ) : (
              <>
                {classes.map((cls, index) => (
                  <View 
                    key={index} 
                    style={[
                      styles.classCard,
                      currentClassIndex === index && styles.currentClassCard
                    ]}
                  >
                    {/* Current Class Indicator */}
                    {currentClassIndex === index && (
                      <View style={styles.currentClassBadge}>
                        <View style={styles.pulseDot} />
                        <Text style={styles.currentClassText}>Now</Text>
                      </View>
                    )}

                    <View style={styles.classCardHeader}>
                      <View style={styles.timeContainer}>
                        <Svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                          <Circle cx="10" cy="10" r="8" stroke="#6B7280" strokeWidth="1.5" fill="none"/>
                          <Path d="M10 5V10L13 13" stroke="#6B7280" strokeWidth="1.5" strokeLinecap="round"/>
                        </Svg>
                        <Text style={styles.classTime}>{cls.time}</Text>
                      </View>
                      {cls.room && (
                        <View style={styles.roomBadge}>
                          <Text style={styles.roomText}>{cls.room}</Text>
                        </View>
                      )}
                    </View>

                    <Text style={styles.classSubject}>{cls.subject}</Text>

                    <View style={styles.classFooter}>
                      {cls.teacher && (
                        <View style={styles.teacherContainer}>
                          <Svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                            <Circle cx="8" cy="5" r="3" stroke="#9CA3AF" strokeWidth="1.5" fill="none"/>
                            <Path d="M2 14C2 11.7909 4.68629 10 8 10C11.3137 10 14 11.7909 14 14" stroke="#9CA3AF" strokeWidth="1.5"/>
                          </Svg>
                          <Text style={styles.teacherText}>{cls.teacher}</Text>
                        </View>
                      )}
                      {cls.block && (
                        <View style={styles.blockBadge}>
                          <Text style={styles.blockText}>Block {cls.block}</Text>
                        </View>
                      )}
                    </View>
                  </View>
                ))}

                {/* View Full Timetable Button */}
                <TouchableOpacity 
                  style={styles.fullTimetableButton} 
                  onPress={openEdupageTimetable}
                >
                  <Svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                    <Rect x="4" y="6" width="16" height="14" rx="2" stroke="#5B4FED" strokeWidth="2" fill="none"/>
                    <Path d="M4 10H20" stroke="#5B4FED" strokeWidth="2"/>
                    <Path d="M9 4V8" stroke="#5B4FED" strokeWidth="2" strokeLinecap="round"/>
                    <Path d="M15 4V8" stroke="#5B4FED" strokeWidth="2" strokeLinecap="round"/>
                  </Svg>
                  <View style={styles.fullTimetableTextContainer}>
                    <Text style={styles.fullTimetableTitle}>View Full Timetable</Text>
                    <Text style={styles.fullTimetableSubtitle}>on MRU EduPage</Text>
                  </View>
                  <Svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                    <Path d="M7 4L13 10L7 16" stroke="#5B4FED" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </Svg>
                </TouchableOpacity>
              </>
            )}
          </View>
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAFAFA',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 50,
    paddingHorizontal: 20,
    paddingBottom: 20,
    backgroundColor: 'white',
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
  },
  headerTitleContainer: {
    flex: 1,
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1F2937',
    fontFamily: 'Inter_700Bold',
  },
  headerSubtitle: {
    fontSize: 13,
    color: '#9CA3AF',
    marginTop: 2,
    fontFamily: 'Inter_400Regular',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 15,
    color: '#6B7280',
    fontFamily: 'Inter_400Regular',
  },
  classInfoCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    marginHorizontal: 20,
    marginTop: 20,
    padding: 16,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  classInfoIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: '#F3F4F6',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  classInfoText: {
    flex: 1,
  },
  classInfoLabel: {
    fontSize: 13,
    color: '#9CA3AF',
    marginBottom: 2,
    fontFamily: 'Inter_400Regular',
  },
  classInfoValue: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
    fontFamily: 'Inter_600SemiBold',
  },
  classCountBadge: {
    backgroundColor: '#5B4FED',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  classCountText: {
    fontSize: 13,
    fontWeight: '600',
    color: 'white',
    fontFamily: 'Inter_600SemiBold',
  },
  classesContainer: {
    padding: 20,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyStateTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1F2937',
    marginTop: 24,
    fontFamily: 'Inter_700Bold',
  },
  emptyStateText: {
    fontSize: 15,
    color: '#9CA3AF',
    marginTop: 8,
    textAlign: 'center',
    fontFamily: 'Inter_400Regular',
  },
  edupageButton: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 24,
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: '#F3F4F6',
    borderRadius: 12,
    gap: 8,
  },
  edupageButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#5B4FED',
    fontFamily: 'Inter_600SemiBold',
  },
  classCard: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  currentClassCard: {
    borderColor: '#10B981',
    borderWidth: 2,
    backgroundColor: '#F0FDF4',
  },
  currentClassBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: '#10B981',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    marginBottom: 12,
    gap: 6,
  },
  pulseDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: 'white',
  },
  currentClassText: {
    fontSize: 12,
    fontWeight: '600',
    color: 'white',
    fontFamily: 'Inter_600SemiBold',
  },
  classCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  timeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  classTime: {
    fontSize: 14,
    fontWeight: '500',
    color: '#6B7280',
    fontFamily: 'Inter_500Medium',
  },
  roomBadge: {
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  roomText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#6B7280',
    fontFamily: 'Inter_600SemiBold',
  },
  classSubject: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 12,
    fontFamily: 'Inter_700Bold',
  },
  classFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  teacherContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flex: 1,
  },
  teacherText: {
    fontSize: 14,
    color: '#9CA3AF',
    fontFamily: 'Inter_400Regular',
  },
  blockBadge: {
    backgroundColor: '#E0F2FE',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  blockText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#0EA5E9',
    fontFamily: 'Inter_600SemiBold',
  },
  fullTimetableButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 16,
    marginTop: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    gap: 12,
  },
  fullTimetableTextContainer: {
    flex: 1,
  },
  fullTimetableTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    fontFamily: 'Inter_600SemiBold',
  },
  fullTimetableSubtitle: {
    fontSize: 13,
    color: '#9CA3AF',
    marginTop: 2,
    fontFamily: 'Inter_400Regular',
  },
});
