import { View, Text, TouchableOpacity, StyleSheet, ScrollView, ActivityIndicator, RefreshControl, Alert, Dimensions, Platform, Linking } from 'react-native';
import { useState, useEffect } from 'react';
import Svg, { Path, Rect, Circle } from 'react-native-svg';
import { bookingAPI, activityAPI, notificationAPI, timetableAPI } from '../services/api';
import { useAuth } from '../contexts/AuthContext';

const { width } = Dimensions.get('window');
const isMobile = width < 768; // Mobile if screen width is less than 768px

export default function DashboardScreen({ route, navigation }) {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [stats, setStats] = useState({
    todayClasses: 0,
    upcomingBookings: 0,
    unreadNotifications: 0
  });
  const [upcomingActivity, setUpcomingActivity] = useState(null);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);

      // Fetch multiple data sources in parallel
      const [bookingsRes, activitiesRes, notificationsRes, myClassesRes] = await Promise.all([
        bookingAPI.getUpcoming().catch(() => ({ success: true, data: [] })),
        activityAPI.getActivities({ limit: 1 }).catch(() => ({ success: true, data: [] })),
        notificationAPI.getUnreadCount().catch(() => ({ success: true, count: 0 })),
        timetableAPI.getMyClasses().catch(() => ({ success: true, classes: [], count: 0 }))
      ]);

      setStats({
        todayClasses: myClassesRes.count || 0,
        upcomingBookings: bookingsRes.data?.length || 0,
        unreadNotifications: notificationsRes.count || 0
      });

      // Set the first upcoming activity
      if (activitiesRes.activities && activitiesRes.activities.length > 0) {
        setUpcomingActivity(activitiesRes.activities[0]);
      }

    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      if (typeof window !== 'undefined') {
        window.alert('Failed to load dashboard data');
      } else {
        Alert.alert('Error', 'Failed to load dashboard data');
      }
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchDashboardData();
    setRefreshing(false);
  };

  const formatActivityDate = (dateStr) => {
    const date = new Date(dateStr);
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    if (date.toDateString() === today.toDateString()) {
      return 'Today';
    } else if (date.toDateString() === tomorrow.toDateString()) {
      return 'Tomorrow';
    } else {
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    }
  };

  const formatActivityTime = (dateStr) => {
    const date = new Date(dateStr);
    return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
  };

  const openTimetable = async () => {
    const timetableUrl = 'https://mru.edupage.org/timetable/';
    
    try {
      const supported = await Linking.canOpenURL(timetableUrl);
      if (supported) {
        await Linking.openURL(timetableUrl);
      } else {
        if (typeof window !== 'undefined') {
          window.open(timetableUrl, '_blank');
        } else {
          Alert.alert('Error', 'Cannot open timetable link');
        }
      }
    } catch (error) {
      console.error('Error opening timetable:', error);
      if (typeof window !== 'undefined') {
        window.open(timetableUrl, '_blank');
      } else {
        Alert.alert('Error', 'Failed to open timetable');
      }
    }
  };

  const quickActions = [
    { id: 1, name: 'Find Rooms', icon: 'rooms', color: '#E8E5FF', screen: 'RoomFinder' },
    { id: 2, name: 'Events', icon: 'events', color: '#E8E5FF', screen: 'ActivityLookup' },
    { id: 3, name: 'Help Hub', icon: 'help', color: '#E5F5F8', screen: 'HelpHub' },
    { id: 4, name: 'Lost &\nFound', icon: 'lost', color: '#FFE8E8', screen: 'LostAndFound' },
  ];

  const renderIcon = (iconType) => {
    const iconSize = isMobile ? 28 : 36; // Responsive icon size
    switch (iconType) {
      case 'rooms':
        return (
          <Svg width={iconSize} height={iconSize} viewBox="0 0 24 24" fill="none">
            <Path d="M12 2L2 7L12 12L22 7L12 2Z" stroke="#5B4FED" strokeWidth="2" fill="none"/>
            <Path d="M2 17L12 22L22 17" stroke="#5B4FED" strokeWidth="2" fill="none"/>
            <Path d="M2 12L12 17L22 12" stroke="#5B4FED" strokeWidth="2" fill="none"/>
          </Svg>
        );
      case 'events':
        return (
          <Svg width={iconSize} height={iconSize} viewBox="0 0 24 24" fill="none">
            <Rect x="3" y="4" width="18" height="18" rx="2" stroke="#5B4FED" strokeWidth="2" fill="none"/>
            <Path d="M3 10H21" stroke="#5B4FED" strokeWidth="2"/>
            <Path d="M8 2V6" stroke="#5B4FED" strokeWidth="2" strokeLinecap="round"/>
            <Path d="M16 2V6" stroke="#5B4FED" strokeWidth="2" strokeLinecap="round"/>
          </Svg>
        );
      case 'help':
        return (
          <Svg width={iconSize} height={iconSize} viewBox="0 0 24 24" fill="none">
            <Circle cx="12" cy="12" r="9" stroke="#5BBFCD" strokeWidth="2" fill="none"/>
            <Path d="M12 17V17.01" stroke="#5BBFCD" strokeWidth="2" strokeLinecap="round"/>
            <Path d="M12 13.5C12 13.5 14 12 14 10C14 8.89543 13.1046 8 12 8C10.8954 8 10 8.89543 10 10" stroke="#5BBFCD" strokeWidth="2" strokeLinecap="round"/>
          </Svg>
        );
      case 'lost':
        return (
          <Svg width={iconSize} height={iconSize} viewBox="0 0 24 24" fill="none">
            <Path d="M21 10C21 17 12 23 12 23C12 23 3 17 3 10C3 5.02944 7.02944 1 12 1C16.9706 1 21 5.02944 21 10Z" stroke="#EF4444" strokeWidth="2" fill="none"/>
            <Circle cx="12" cy="10" r="3" stroke="#EF4444" strokeWidth="2" fill="none"/>
          </Svg>
        );
      default:
        return null;
    }
  };

  return (
    <View style={styles.container}>
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#5B4FED" />
          <Text style={styles.loadingText}>Loading dashboard...</Text>
        </View>
      ) : (
        <ScrollView 
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#5B4FED']} />
          }
        >
          {/* Header */}
          <View style={styles.header}>
            <View>
              <Text style={styles.greeting}>Hello, {user?.name || 'Student'}! 👋</Text>
              <Text style={styles.subGreeting}>Good to see you back</Text>
            </View>
            <View style={styles.headerRight}>
              <TouchableOpacity 
                style={styles.notificationButton}
                onPress={() => navigation.navigate('Notifications')}
              >
                <Svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                  <Path d="M18 8C18 6.4087 17.3679 4.88258 16.2426 3.75736C15.1174 2.63214 13.5913 2 12 2C10.4087 2 8.88258 2.63214 7.75736 3.75736C6.63214 4.88258 6 6.4087 6 8C6 15 3 17 3 17H21C21 17 18 15 18 8Z" stroke="#5B4FED" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
                  <Path d="M13.73 21C13.5542 21.3031 13.3019 21.5547 12.9982 21.7295C12.6946 21.9044 12.3504 21.9965 12 21.9965C11.6496 21.9965 11.3054 21.9044 11.0018 21.7295C10.6982 21.5547 10.4458 21.3031 10.27 21" stroke="#5B4FED" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </Svg>
                {stats.unreadNotifications > 0 && (
                  <View style={styles.notificationBadge}>
                    <Text style={styles.notificationBadgeText}>
                      {stats.unreadNotifications > 9 ? '9+' : stats.unreadNotifications}
                    </Text>
                  </View>
                )}
              </TouchableOpacity>
              <TouchableOpacity 
                style={styles.profilePicture}
                onPress={() => navigation.navigate('Profile')}
              >
                <Text style={styles.profileInitial}>
                  {user?.name?.charAt(0).toUpperCase() || 'U'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Check Timetable Card */}
          <TouchableOpacity 
            style={styles.classesCard}
            onPress={openTimetable}
            activeOpacity={0.8}
          >
            <View style={styles.classesIconContainer}>
              <Svg width={isMobile ? 24 : 28} height={isMobile ? 24 : 28} viewBox="0 0 28 28" fill="none">
                <Rect x="4" y="6" width="20" height="18" rx="2" stroke="white" strokeWidth="2" fill="none"/>
                <Path d="M4 12H24" stroke="white" strokeWidth="2"/>
                <Path d="M10 4V8" stroke="white" strokeWidth="2" strokeLinecap="round"/>
                <Path d="M18 4V8" stroke="white" strokeWidth="2" strokeLinecap="round"/>
              </Svg>
            </View>
            <View style={styles.classesInfo}>
              <Text style={styles.classesTitle}>Check Timetable</Text>
              <Text style={styles.classesCount}>View your class schedule</Text>
            </View>
            <View style={styles.viewTimetableButton}>
              <Text style={styles.viewTimetableText}>View →</Text>
            </View>
          </TouchableOpacity>

        {/* Quick Actions */}
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <View style={styles.quickActionsGrid}>
          {quickActions.map((action) => (
            <TouchableOpacity 
              key={action.id} 
              style={styles.quickActionCard}
              onPress={() => action.screen && navigation.navigate(action.screen)}
            >
              <View style={[styles.quickActionIcon, { backgroundColor: action.color }]}>
                {renderIcon(action.icon)}
              </View>
              <Text style={styles.quickActionText}>{action.name}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Upcoming Events */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Upcoming Events</Text>
          <TouchableOpacity onPress={() => navigation.navigate('ActivityLookup')}>
            <Text style={styles.viewAllText}>View All</Text>
          </TouchableOpacity>
        </View>

        {upcomingActivity ? (
          <TouchableOpacity 
            style={styles.eventCard}
            onPress={() => navigation.navigate('ActivityDetails', { activityId: upcomingActivity._id })}
          >
            <View style={styles.eventImagePlaceholder}>
              <Svg width="40" height="40" viewBox="0 0 40 40" fill="none">
                <Rect width="40" height="40" rx="8" fill="#E8E5FF"/>
                <Path d="M20 15V25M15 20H25" stroke="#5B4FED" strokeWidth="2" strokeLinecap="round"/>
              </Svg>
            </View>
            <View style={styles.eventInfo}>
              <Text style={styles.eventTitle}>{upcomingActivity.title}</Text>
              <Text style={styles.eventLocation}>{upcomingActivity.location}</Text>
              <Text style={styles.eventTime}>
                {formatActivityDate(upcomingActivity.date)} · {formatActivityTime(upcomingActivity.date)}
              </Text>
            </View>
            <Text style={styles.eventArrow}>›</Text>
          </TouchableOpacity>
        ) : (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyText}>No upcoming events</Text>
            <TouchableOpacity onPress={() => navigation.navigate('ActivityLookup')}>
              <Text style={styles.browseText}>Browse all activities →</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
      )}

      {/* Bottom Navigation */}
      <View style={styles.bottomNav}>
        <TouchableOpacity style={styles.navItem}>
          <Svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <Path d="M3 9L12 2L21 9V20C21 20.5304 20.7893 21.0391 20.4142 21.4142C20.0391 21.7893 19.5304 22 19 22H5C4.46957 22 3.96086 21.7893 3.58579 21.4142C3.21071 21.0391 3 20.5304 3 20V9Z" stroke="#5B4FED" strokeWidth="2" fill="none"/>
          </Svg>
          <Text style={[styles.navText, styles.navTextActive]}>Home</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.navItem}
          onPress={() => navigation.navigate('RoomFinder')}
        >
          <Svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <Path d="M12 2L2 7L12 12L22 7L12 2Z" stroke="#9CA3AF" strokeWidth="2" fill="none"/>
            <Path d="M2 17L12 22L22 17" stroke="#9CA3AF" strokeWidth="2" fill="none"/>
            <Path d="M2 12L12 17L22 12" stroke="#9CA3AF" strokeWidth="2" fill="none"/>
          </Svg>
          <Text style={styles.navText}>Rooms</Text>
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
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F8F9FA',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: '#9CA3AF',
    fontFamily: 'Inter_400Regular',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: isMobile ? 20 : 48,
    paddingTop: isMobile ? 16 : 32,
    paddingBottom: isMobile ? 16 : 32,
    maxWidth: 1280,
    width: '100%',
    alignSelf: 'center',
    backgroundColor: '#F8F9FA',
  },
  greeting: {
    fontSize: isMobile ? 20 : 28,
    fontWeight: '700',
    color: '#111827',
    fontFamily: 'Inter_700Bold',
    letterSpacing: -0.5,
  },
  subGreeting: {
    fontSize: isMobile ? 13 : 15,
    color: '#6B7280',
    marginTop: 4,
    fontFamily: 'Inter_400Regular',
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  notificationButton: {
    width: isMobile ? 36 : 44,
    height: isMobile ? 36 : 44,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
    backgroundColor: 'white',
    borderRadius: isMobile ? 10 : 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  notificationBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    backgroundColor: '#EF4444',
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 5,
    borderWidth: 2,
    borderColor: '#F8F9FA',
  },
  notificationBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: 'white',
    fontFamily: 'Inter_700Bold',
  },
  profilePicture: {
    width: isMobile ? 36 : 44,
    height: isMobile ? 36 : 44,
    borderRadius: isMobile ? 10 : 12,
    backgroundColor: '#5B4FED',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#E8E5FF',
  },
  profileInitial: {
    fontSize: isMobile ? 16 : 18,
    fontWeight: '700',
    color: 'white',
    fontFamily: 'Inter_700Bold',
  },
  classesCard: {
    backgroundColor: '#93C5FD',
    borderRadius: isMobile ? 12 : 16,
    padding: isMobile ? 16 : 28,
    marginHorizontal: isMobile ? 20 : 48,
    marginBottom: isMobile ? 20 : 32,
    flexDirection: 'row',
    alignItems: 'center',
    maxWidth: 1280,
    alignSelf: 'center',
    width: '100%',
    shadowColor: '#93C5FD',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 4,
  },
  classesIconContainer: {
    width: isMobile ? 48 : 64,
    height: isMobile ? 48 : 64,
    borderRadius: isMobile ? 10 : 14,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: isMobile ? 12 : 20,
  },
  classesInfo: {
    flex: 1,
  },
  classesTitle: {
    fontSize: isMobile ? 16 : 20,
    fontWeight: '600',
    color: 'white',
    fontFamily: 'Inter_600SemiBold',
    letterSpacing: -0.3,
  },
  classesCount: {
    fontSize: isMobile ? 13 : 15,
    color: 'rgba(255, 255, 255, 0.85)',
    marginTop: 4,
    fontFamily: 'Inter_400Regular',
  },
  viewTimetableButton: {
    paddingVertical: isMobile ? 8 : 10,
    paddingHorizontal: isMobile ? 14 : 20,
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    borderRadius: isMobile ? 8 : 10,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  viewTimetableText: {
    fontSize: isMobile ? 13 : 14,
    fontWeight: '600',
    color: 'white',
    fontFamily: 'Inter_600SemiBold',
  },
  sectionTitle: {
    fontSize: isMobile ? 17 : 20,
    fontWeight: '600',
    color: '#111827',
    paddingHorizontal: isMobile ? 20 : 48,
    marginBottom: isMobile ? 12 : 20,
    maxWidth: 1280,
    alignSelf: 'center',
    width: '100%',
    fontFamily: 'Inter_600SemiBold',
    letterSpacing: -0.3,
  },
  quickActionsGrid: {
    flexDirection: 'row',
    paddingHorizontal: isMobile ? 20 : 48,
    marginBottom: isMobile ? 20 : 40,
    gap: isMobile ? 12 : 20,
    maxWidth: 1280,
    alignSelf: 'center',
    width: '100%',
  },
  quickActionCard: {
    flex: 1,
    backgroundColor: isMobile ? 'transparent' : 'white',
    borderRadius: isMobile ? 0 : 16,
    padding: isMobile ? 12 : 28,
    alignItems: 'center',
    borderWidth: isMobile ? 0 : 1,
    borderColor: isMobile ? 'transparent' : '#E5E7EB',
    minHeight: isMobile ? 'auto' : 160,
    justifyContent: 'center',
  },
  quickActionIcon: {
    width: isMobile ? 56 : 72,
    height: isMobile ? 56 : 72,
    borderRadius: isMobile ? 12 : 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: isMobile ? 8 : 14,
  },
  quickActionText: {
    fontSize: isMobile ? 12 : 15,
    fontWeight: '500',
    color: '#111827',
    textAlign: 'center',
    fontFamily: 'Inter_500Medium',
    letterSpacing: -0.2,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: isMobile ? 20 : 48,
    marginBottom: isMobile ? 12 : 20,
    maxWidth: 1280,
    alignSelf: 'center',
    width: '100%',
  },
  viewAllText: {
    fontSize: 14,
    color: '#5B4FED',
    fontWeight: '600',
    fontFamily: 'Inter_600SemiBold',
  },
  eventCard: {
    backgroundColor: 'white',
    borderRadius: isMobile ? 12 : 16,
    padding: isMobile ? 16 : 24,
    marginHorizontal: isMobile ? 20 : 48,
    marginBottom: isMobile ? 20 : 28,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    maxWidth: 1280,
    alignSelf: 'center',
    width: '100%',
  },
  eventImagePlaceholder: {
    width: isMobile ? 64 : 88,
    height: isMobile ? 64 : 88,
    borderRadius: isMobile ? 10 : 14,
    marginRight: isMobile ? 12 : 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  eventInfo: {
    flex: 1,
  },
  eventTitle: {
    fontSize: isMobile ? 15 : 18,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 6,
    fontFamily: 'Inter_600SemiBold',
    letterSpacing: -0.3,
  },
  eventLocation: {
    fontSize: isMobile ? 13 : 14,
    color: '#6B7280',
    marginBottom: 3,
    fontFamily: 'Inter_400Regular',
  },
  eventTime: {
    fontSize: isMobile ? 13 : 14,
    color: '#6B7280',
    fontFamily: 'Inter_400Regular',
  },
  eventArrow: {
    fontSize: 24,
    color: '#D1D5DB',
  },
  emptyCard: {
    backgroundColor: 'white',
    borderRadius: isMobile ? 12 : 16,
    padding: isMobile ? 24 : 40,
    marginHorizontal: isMobile ? 20 : 48,
    marginBottom: isMobile ? 20 : 28,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    maxWidth: 1280,
    alignSelf: 'center',
    width: '100%',
  },
  emptyText: {
    fontSize: 15,
    color: '#9CA3AF',
    marginBottom: 10,
    fontFamily: 'Inter_400Regular',
  },
  browseText: {
    fontSize: 14,
    color: '#5B4FED',
    fontWeight: '600',
    fontFamily: 'Inter_600SemiBold',
  },
  bottomNav: {
    flexDirection: 'row',
    backgroundColor: 'white',
    paddingVertical: 14,
    paddingBottom: 20,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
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
});
